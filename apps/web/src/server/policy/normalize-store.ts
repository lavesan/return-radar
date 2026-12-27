/** `"  Magazine  Luiza "` → `"magazine luiza"`: lower-case, accents and extra spaces removed, for fixture lookup. */
export function normalizeStore(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
