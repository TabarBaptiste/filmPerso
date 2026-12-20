/** « Amélie : Le Fabuleux Destin » → « amelie-le-fabuleux-destin ». */
export const slugify = (title: string): string =>
  title
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Adresse d'une fiche : « /film/550-fight-club ». */
export function moviePath(id: number, title: string): string {
  const slug = slugify(title);
  return slug ? `/film/${id}-${slug}` : `/film/${id}`;
}

/** Lit l'identifiant de « 550 » ou « 550-fight-club ». */
export function movieIdFromParam(param: string): number | undefined {
  const id = Number(/^(\d+)(-[a-z0-9-]*)?$/.exec(param)?.[1]);
  return id > 0 ? id : undefined;
}
