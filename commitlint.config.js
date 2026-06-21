module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      ['core', 'react', 'vue', 'svelte', 'web-component', 'adapters', 'docs', 'web', 'scripts', 'ci', 'release']
    ]
  }
}
