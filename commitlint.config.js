/** @type {import("@commitlint/types").UserConfig} */
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      [
        'core',
        'web',
        'mobile',
        'admin',
        'marketing',
        'ai-engine',
        'database',
        'storage',
        'types',
        'ui',
        'config',
        'render-worker',
        'auth',
        'billing',
        'rendering',
        'sharing',
        'onboarding',
        'analytics',
        'devops',
        'deps',
      ],
    ],
    'body-max-line-length': [0],
  },
}
