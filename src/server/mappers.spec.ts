import { pickTrailer, toMovieDetail, toMovieSummary, toPage } from './mappers';
import { tmdbDetail, tmdbMovie, tmdbPage } from './testing/fixtures';

describe('toMovieSummary', () => {
  it('convertit un film TMDB et arrondit la note', () => {
    expect(toMovieSummary(tmdbMovie())).toEqual({
      id: 550,
      title: 'Fight Club',
      originalTitle: 'Fight Club',
      overview: 'Un employé de bureau insomniaque…',
      posterPath: '/poster.jpg',
      backdropPath: '/backdrop.jpg',
      releaseDate: '1999-10-15',
      year: 1999,
      rating: 8.4,
      voteCount: 30000,
      genreIds: [18, 53],
    });
  });

  it('masque la note quand il y a trop peu de votes', () => {
    expect(toMovieSummary(tmdbMovie({ vote_count: 3, vote_average: 10 })).rating).toBeNull();
  });

  it('accepte une date de sortie vide', () => {
    const summary = toMovieSummary(tmdbMovie({ release_date: '' }));
    expect(summary.releaseDate).toBeNull();
    expect(summary.year).toBeNull();
  });
});

describe('toPage', () => {
  it('plafonne le nombre de pages à 500, comme TMDB', () => {
    expect(toPage(tmdbPage([tmdbMovie()], 1, 40_000), toMovieSummary).totalPages).toBe(500);
  });
});

describe('pickTrailer', () => {
  it('préfère la bande-annonce officielle en français sur YouTube', () => {
    expect(pickTrailer(tmdbDetail().videos!.results)?.key).toBe('vf');
  });

  it('renvoie null sans vidéo YouTube', () => {
    expect(pickTrailer([])).toBeNull();
  });
});

describe('toMovieDetail', () => {
  const detail = toMovieDetail(tmdbDetail(), 'FR');

  it('dédoublonne la réalisation et garde les scénaristes', () => {
    expect(detail.directors.map((p) => p.name)).toEqual(['David Fincher']);
    expect(detail.writers.map((p) => p.name)).toEqual(['Jim Uhls', 'Chuck Palahniuk']);
  });

  it('trie la distribution par ordre de crédit', () => {
    expect(detail.cast.map((c) => c.name)).toEqual(['Brad Pitt', 'Edward Norton']);
  });

  it('lit la classification du pays demandé', () => {
    expect(detail.certification).toBe('16');
    expect(toMovieDetail(tmdbDetail(), 'US').certification).toBe('R');
  });

  it('trie les plateformes par priorité', () => {
    expect(detail.providers.flatrate.map((p) => p.name)).toEqual(['A', 'B']);
    expect(detail.providers.rent).toEqual([]);
  });

  it('remplace les valeurs vides par null', () => {
    expect(detail.homepage).toBeNull();
    expect(toMovieDetail(tmdbDetail({ budget: 0, runtime: 0 })).budget).toBeNull();
  });
});
