// #region Imports

import { Pipe, type PipeTransform } from '@angular/core';
import { formatName } from '@pixel-brewery/wortlaut-frontend-core';

// #endregion

/**
 * Writes the name of a catalog format, for example `JSON`.
 */
@Pipe({ name: 'catalogFormat' })
export class CatalogFormatPipe implements PipeTransform {
  // #region Methods

  /**
   * @param format The format.
   * @returns Its name.
   */
  public transform(format: string): string {
    return formatName(format);
  }

  // #endregion
}
