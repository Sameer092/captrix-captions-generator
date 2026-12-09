module.exports = {
  root: true,
  extends: 'expo',
  ignorePatterns: ['node_modules/', '.expo/', 'dist/'],
  rules: {
    'import/no-unresolved': 'off',
    'import/namespace': 'off',
    'prefer-const': 'off',
  },
  overrides: [
    {
      files: ['*.ts', '*.tsx', '*.js'],
      env: { es2021: true, node: true, browser: true },
      globals: { __DEV__: 'readonly' },
      rules: { 'no-undef': 'error' },
    },
    {
      files: ['**/__tests__/**'],
      env: { jest: true },
    },
  ],
};
