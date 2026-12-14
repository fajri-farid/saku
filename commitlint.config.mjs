function bulletBody({ body }) {
  return [
    Boolean(body) && body.split(/\r?\n/).every((line) => /^- \S/.test(line) && line.length <= 100),
    'Use a mandatory bullet body with one point per line, up to 100 characters including "- ".',
  ];
}

export default {
  defaultIgnores: false,
  extends: ['@commitlint/config-conventional'],
  plugins: [{ rules: { 'body-bullets': bulletBody } }],
  rules: {
    'body-bullets': [2, 'always'],
    'body-leading-blank': [2, 'always'],
    'body-max-line-length': [2, 'always', 100],
    'header-max-length': [2, 'always', 150],
    'footer-max-line-length': [2, 'always', 100],
  },
};
