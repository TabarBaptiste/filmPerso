import { currentReRelease, nextRelease, theatricalDates } from './releases';

const today = '2026-12-20';

describe('dates de sortie en France', () => {
  it('ne garde que les sorties en salle du pays, triées', () => {
    const data = {
      results: [
        {
          iso_3166_1: 'FR',
          release_dates: [
            { certification: '', type: 3, release_date: '2027-01-13T00:00:00.000Z' },
            { certification: '', type: 4, release_date: '2027-05-01T00:00:00.000Z' },
            { certification: '', type: 2, release_date: '2026-12-23T00:00:00.000Z' },
          ],
        },
      ],
    };
    expect(theatricalDates(data, 'FR')).toEqual(['2026-12-23', '2027-01-13']);
    expect(theatricalDates(data, 'US')).toEqual([]);
  });

  it('annonce la prochaine sortie et signale les ressorties', () => {
    expect(nextRelease(['2027-01-13'], today)).toEqual({ date: '2027-01-13', reRelease: false });
    expect(nextRelease(['1977-10-19', '2027-01-13'], today)).toEqual({
      date: '2027-01-13',
      reRelease: true,
    });
  });

  it('écarte les films déjà sortis ou déjà à l’affiche', () => {
    expect(nextRelease(['2026-12-11'], today)).toBeNull();
    expect(nextRelease(['2026-12-01', '2026-12-23'], today)).toBeNull();
  });

  it('retrouve la ressortie en cours', () => {
    expect(currentReRelease(['2017-01-25', '2026-12-16'], today)).toBe('2026-12-16');
    expect(currentReRelease(['2026-12-16'], today)).toBeNull();
  });
});
