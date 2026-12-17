
const CATEGORY_CLASSES = {
  'gobierno propio': 'category-government',
  'institucional': 'category-institutional',
  'salud': 'category-health',
  'territorio': 'category-territory',
  'actualidad': 'category-current',
  'cultura': 'category-culture',
  'educacion': 'category-education',
  'medio ambiente': 'category-environment',
  'derechos humanos': 'category-human-rights',
  'comunidad': 'category-community',
  'mujer y familia': 'category-women-family',
  'juventud': 'category-youth',
  'economia propia': 'category-economy',
  'deporte y recreacion': 'category-sports',
  'convocatorias': 'category-announcements'
} as const;

type NewsCategoryKey = keyof typeof CATEGORY_CLASSES;

export type NewsCategoryClass =
  | (typeof CATEGORY_CLASSES)[NewsCategoryKey]
  | 'category-default';

export function getNewsCategoryClass(
  category: string | null | undefined
): NewsCategoryClass {

  const normalizedCategory = (category ?? '')
    .trim()
    .toLocaleLowerCase('es-CO')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');

  if (
    Object.prototype.hasOwnProperty.call(
      CATEGORY_CLASSES,
      normalizedCategory
    )
  ) {
    return CATEGORY_CLASSES[
      normalizedCategory as NewsCategoryKey
    ];
  }

  return 'category-default';
}
