// #region Imports

import { baseConfig } from './base.eslint.config.mjs';

// #endregion

/**
 * The lint rules of every frontend project. Each project keeps its own `tsconfig.eslint.json`.
 *
 * @returns The configurations.
 */
export function frontendConfig() {
  return [
    ...baseConfig,
    {
      languageOptions: {
        parserOptions: {
          project: 'tsconfig.eslint.json',
        },
      },
      files: ['**/*.ts'],
      rules: {
        // Presenters and stores expose signals as read-only fields, and Angular composes classes through decorators.
        '@typescript-eslint/member-ordering': 'off',
        // The main entries of Mosaik register or pull in every element and defeat tree shaking.
        'no-restricted-imports': [
          'error',
          {
            paths: [
              {
                name: '@pixel-brewery/mosaik-elements-foundation',
                message:
                  'The Foundation main entry registers every Mosaik element. Import from the entry that declares the name, such as @pixel-brewery/mosaik-elements-foundation/components/<name>, or from @pixel-brewery/mosaik-elements.',
              },
              {
                name: '@pixel-brewery/mosaik-elements-angular',
                message:
                  'Import Mosaik Angular symbols from their entry point: @pixel-brewery/mosaik-elements-angular/components/<name>, /cdk/<name> or /runtime.',
              },
            ],
          },
        ],
      },
    },
  ];
}
