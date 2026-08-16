import eslint from '@eslint/js';

export default [
  {
    ignores: ['node_modules/', 'template/', 'coverage/', 'dist/'],
  },
  eslint.configs.recommended,
  {
    files: ['bin/**/*.js', 'src/**/*.js', 'scripts/**/*.js', 'test/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        console: 'readonly',
        process: 'readonly',
        fetch: 'readonly',
        AbortSignal: 'readonly',
        Response: 'readonly',
        setTimeout: 'readonly',
        Buffer: 'readonly',
        structuredClone: 'readonly',
      },
    },
    rules: {
      'no-console': 'off',
    },
  },
];
