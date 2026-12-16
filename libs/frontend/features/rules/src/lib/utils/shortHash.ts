/**
 * Writes a content hash short enough to read.
 *
 * @param hash The hash.
 * @returns For example `sha256:fdaa4ba6…7d36`.
 */
export function shortHash(hash: string): string {
  return `${hash.slice(0, 'sha256:'.length + 8)}…${hash.slice(-4)}`;
}
