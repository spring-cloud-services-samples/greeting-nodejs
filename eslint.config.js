import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import js from '@eslint/js';
import prettier from 'eslint-plugin-prettier/recommended';

export default defineConfig([
  prettier,
  { files: ['**/*.js'], languageOptions: { globals: globals.node } },
  { files: ['**/*.js'], plugins: { js }, extends: ['js/recommended'] },
  globalIgnores(['node_modules/', 'dist/']),
]);
