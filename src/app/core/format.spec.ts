import {
  excerpt,
  formatDate,
  formatRating,
  formatRuntime,
  formatUsd,
  languageName,
  plural,
} from './format';

describe('format', () => {
  it('formate la note avec une virgule', () => {
    expect(formatRating(7.8)).toBe('7,8');
    expect(formatRating(8)).toBe('8,0');
    expect(formatRating(null)).toBe('–');
  });

  it('formate la durée', () => {
    expect(formatRuntime(139)).toBe('2 h 19');
    expect(formatRuntime(120)).toBe('2 h');
    expect(formatRuntime(45)).toBe('45 min');
    expect(formatRuntime(null)).toBeNull();
  });

  it('formate les dates en français', () => {
    expect(formatDate('1999-10-15')).toBe('15 octobre 1999');
    expect(formatDate('')).toBeNull();
  });

  it('formate les montants en dollars', () => {
    expect(formatUsd(63_000_000)).toMatch(/^63\sM\s\$US$/);
    expect(formatUsd(100_853_753)).toMatch(/^101\sM\s\$US$/);
    expect(formatUsd(null)).toBeNull();
  });

  it('raccourcit un texte sur un mot entier', () => {
    expect(excerpt('Un héros, seul contre tous.', 100)).toBe('Un héros, seul contre tous.');
    expect(excerpt('Un héros, seul contre tous.', 12)).toBe('Un héros…');
    expect(excerpt('Anticonstitutionnellement', 4)).toBe('Anti…');
  });

  it('nomme les langues et accorde le pluriel', () => {
    expect(languageName('en')).toBe('Anglais');
    expect(plural(1, 'film')).toBe('1 film');
    expect(plural(1200, 'film')).toMatch(/^1\s200 films$/);
  });
});
