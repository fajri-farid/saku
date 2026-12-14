import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const forbiddenDirectories = /(?:^|\/)(?:\.agents|\.aws|\.codex|\.next|\.output|\.wxt|\.vercel|\.netlify|node_modules|\.pnpm-store|coverage|playwright-report|test-results)(?:\/|$)|(?:^|\/)playwright\/\.auth(?:\/|$)/i;
const credentialFiles = /(?:\.pem|\.key|\.p12|\.pfx|\.jks|\.keystore|\.sqlite3?(?:-wal|-shm)?|\.crx|\.xpi)$|^(?:credentials|application_default_credentials|google-services)\.json$|(?:firebase-adminsdk|service[-_]?account).*\.json$/i;
const secretPatterns = [
  ['private key', /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],
  ['AWS access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['API token', /\b(?:sk-(?:proj-)?[A-Za-z0-9_-]{20,}|(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{12,}|xox[baprs]-[A-Za-z0-9-]{15,})\b/],
  ['credential assignment', /\b(?:_authToken|client[_-]?secret|api[_-]?key|password|passwd|access[_-]?token)\b["']?\s*[:=]\s*["']?([A-Za-z0-9+/_.!@%&*-]{8,})/i],
  ['URL with credentials', /\b(?:https?|postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^/\s:@]+:[^/\s@]+@/i],
  ['client-side secret name', /\b(?:NEXT_PUBLIC_|VITE_)[A-Z0-9_]*(?:SECRET|PRIVATE_KEY|SERVICE_ROLE|ADMIN_EMAIL|PASSWORD)\b/],
  ['private workspace reference', /(?:^|[\s\x60"'(/\\])(?:\.agents|\.codex)[/\\]/],
  ['absolute local path', /(?:[A-Z]:\\Users\\|\/Users\/[^/\s]+\/|\/home\/[^/\s]+\/)/i],
];
const dummyValue = /^(?:your_[a-z0-9_]+_here|change[_-]?me|placeholder|example|undefined|process\.env\b)$/i;

function git(args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function scanText(text, context, findings) {
  for (const line of text.split('\n')) {
    for (const [label, pattern] of secretPatterns) {
      const match = pattern.exec(line);
      if (match && !(label === 'credential assignment' && dummyValue.test(match[1]))) {
        findings.add(context + ': possible ' + label);
      }
    }
  }
}

function scanChanges(command, context, findings) {
  const selection = ['--no-renames', '--diff-filter=AMT'];
  const paths = git([...command, ...selection, '--name-only', '-z', '--']).split('\0');
  for (const path of paths.filter(Boolean)) {
    const name = path.split('/').at(-1);
    if (forbiddenDirectories.test(path) || credentialFiles.test(name) ||
        (/^\.env/i.test(name) && name.toLowerCase() !== '.env.example')) {
      findings.add(context + ': blocked file name or directory (' + JSON.stringify(path) + ')');
    }
  }

  let inHunk = false;
  let file = context;
  let ignoreFile = false;
  const diff = git([...command, ...selection, '--no-ext-diff', '--no-textconv', '--text', '-U0', '--']);
  for (const line of diff.split('\n')) {
    if (line.startsWith('diff --git ')) {
      inHunk = false;
      file = context;
      ignoreFile = false;
    } else if (!inHunk && line.startsWith('+++ ')) {
      file = context + ' ' + line.slice(4);
      ignoreFile = /\/\.gitignore"?$/.test(line);
    } else if (line.startsWith('@@ ')) {
      inHunk = true;
    } else if (inHunk && line.startsWith('+')) {
      const added = line.slice(1);
      if (ignoreFile && /^\/?\.(?:agents|codex)\/?\s*$/.test(added)) continue;
      scanText(added, file, findings);
    }
  }
}

function scanOutgoing(input, findings) {
  const revisions = new Set();
  const objectId = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;
  for (const line of input.trim().split(/\r?\n/).filter(Boolean)) {
    const fields = line.split(/\s+/);
    const [, local, , remote] = fields;
    if (fields.length !== 4 || !objectId.test(local) || !objectId.test(remote)) {
      throw new Error('invalid pre-push input');
    }
    if (/^0+$/.test(local)) continue;

    const tip = git(['rev-parse', '--verify', local + '^{commit}']).trim();
    const range = [tip];
    if (!/^0+$/.test(remote)) {
      try {
        range.push('^' + git(['rev-parse', '--verify', remote + '^{commit}']).trim());
      } catch (error) {
        if (error.status !== 128) throw error;
        // Scan the full history when the remote commit is unavailable locally.
      }
    }
    for (const commit of git(['rev-list', ...range]).trim().split(/\s+/).filter(Boolean)) {
      revisions.add(commit);
    }
  }

  for (const commit of revisions) {
    const context = 'outgoing commit ' + commit.slice(0, 12);
    scanChanges(['diff-tree', '--root', '-r', '-m', '--no-commit-id', commit], context, findings);
    scanText(git(['show', '-s', '--format=%B', commit]), context + ' message', findings);
  }
}

try {
  const [mode, messageFile] = process.argv.slice(2);
  const findings = new Set();
  if (mode === 'staged') {
    scanChanges(['diff', '--cached'], 'staged', findings);
    if (findings.size === 0) {
      try {
        git(['diff', '--cached', '--check']);
      } catch {
        findings.add('staged changes failed the Git whitespace check');
      }
    }
  } else if (mode === 'outgoing') {
    scanOutgoing(readFileSync(0, 'utf8'), findings);
  } else if (mode === 'message') {
    scanText(readFileSync(messageFile, 'utf8'), 'commit message', findings);
  } else {
    throw new Error('unknown hook mode');
  }
  for (const finding of findings) console.error('Saku Git guard: ' + finding);
  if (findings.size > 0) process.exitCode = 1;
} catch {
  console.error('Saku Git guard could not complete its checks. Verify the repository and hook inputs.');
  process.exitCode = 1;
}
