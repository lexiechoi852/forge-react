/** The base address and an absolute path, with any trailing slashes on the base dropped. */
export function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, "")}${path}`;
}
