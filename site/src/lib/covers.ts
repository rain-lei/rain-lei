import type { categoryLabels } from './posts';

export const coverPresets = {
  reading: { name: '读书', src: '/images/loopy/reading.png' },
  snack: { name: '吃汉堡', src: '/images/loopy/snack.png' },
  headphones: { name: '戴耳机', src: '/images/loopy/programmer.png' },
} as const;

export type CoverPreset = keyof typeof coverPresets;
export type Category = keyof typeof categoryLabels;

export const categoryCovers = {
  study: 'reading',
  life: 'snack',
  entertainment: 'headphones',
} as const satisfies Record<Category, CoverPreset>;

export function isCoverPreset(value: string): value is CoverPreset {
  return Object.hasOwn(coverPresets, value);
}

export function isCustomCover(value: string) {
  if (/[\r\n\\]/.test(value)) return false;
  try {
    if (/^\/(uploads|images)\//.test(value)) {
      const url = new URL(value, 'https://www.rainlei.xyz');
      return /^\/(uploads|images)\/.*[^/]$/.test(url.pathname);
    }
    if (!/^https:\/\/[^/]/i.test(value)) return false;
    const url = new URL(value);
    return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function resolveCover(category: Category, value?: string | false | null) {
  if (value === false || value === 'none') return null;
  const key = !value || value === 'auto' ? categoryCovers[category] : value;
  if (isCoverPreset(key)) return { preset: key, src: coverPresets[key].src };
  return isCustomCover(key) ? { preset: undefined, src: key } : null;
}
