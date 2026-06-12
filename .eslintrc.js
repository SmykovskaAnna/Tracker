module.exports = {
  extends: ['expo', 'eslint:recommended'],
  plugins: ['@typescript-eslint'],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
  rules: {
    // Catch real bugs
    'no-console': ['warn', { allow: ['error', 'warn'] }],
    'no-unused-vars': 'off',
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],

    // React best practices
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',

    // Code quality
    'no-duplicate-imports': 'error',
    'prefer-const': 'warn',
    'no-var': 'error',
  },
  env: {
    browser: true,
    es2022: true,
    node: true,
    jest: true,
  },
  ignorePatterns: ['node_modules/', '.expo/', 'dist/', 'coverage/'],
};
