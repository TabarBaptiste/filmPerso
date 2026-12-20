import { certificationLabel } from './movie-page';

describe('certificationLabel', () => {
  it('traduit les classifications françaises', () => {
    expect(certificationLabel('12')).toBe('Interdit aux moins de 12 ans');
    expect(certificationLabel('U')).toBe('Tous publics');
    expect(certificationLabel('')).toBeNull();
    expect(certificationLabel(null)).toBeNull();
  });
});
