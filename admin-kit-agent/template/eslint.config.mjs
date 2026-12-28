import { defineConfig, globalIgnores } from 'eslint/config'
import next from '@next/eslint-plugin-next'
import hooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', '.claude/**', '.agents/**']),
  {
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    extends: [next.configs['core-web-vitals'], hooks.configs.flat.recommended],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'React', property: 'createClass' },
        { object: 'React', property: 'PropTypes' },
        { object: 'ReactDOM', property: 'render' },
        { object: 'ReactDOM', property: 'hydrate' },
        { object: 'ReactDOM', property: 'unmountComponentAtNode' },
      ],
    },
  },
  { files: ['**/*.{ts,tsx,mts,cts}'], extends: [tseslint.configs.recommended] },
])
