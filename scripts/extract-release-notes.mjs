import { readFileSync } from 'node:fs';

try {
  const [tag] = process.argv.slice(2);
  if (!/^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(tag ?? '')) {
    throw new Error('Expected a stable release tag such as v0.1.0.');
  }

  const version = tag.slice(1);
  const extension = JSON.parse(readFileSync('apps/extension/package.json', 'utf8'));
  if (extension.version !== version) {
    throw new Error(`Tag ${tag} does not match extension version ${extension.version}.`);
  }

  const lines = readFileSync('CHANGELOG.md', 'utf8').split(/\r?\n/);
  const heading = `## [${version}]`;
  const matches = lines.flatMap((line, index) => {
    const text = line.trim();
    return text === heading || text.startsWith(`${heading} - `) ? [index] : [];
  });
  if (matches.length !== 1) {
    throw new Error(`CHANGELOG.md must contain exactly one ${heading} heading.`);
  }

  const body = lines.slice(matches[0] + 1);
  const boundary = body.findIndex(line => /^##\s|^\[[^\]]+\]:/.test(line.trim()));
  const notes = (boundary === -1 ? body : body.slice(0, boundary)).join('\n').trim();
  if (!notes) {
    throw new Error(`Release notes for ${tag} are empty.`);
  }

  process.stdout.write(`${notes}\n`);
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
