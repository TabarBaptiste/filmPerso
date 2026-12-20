import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ToastService } from './toast';

describe('ToastService', () => {
  it('ferme le message au changement de page, mais pas au changement de filtre', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'films', children: [] },
          { path: 'ma-liste', children: [] },
        ]),
      ],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/films');
    const service = TestBed.inject(ToastService);
    service.show('Ajouté.');

    await router.navigateByUrl('/films?genre=18');
    expect(service.toasts()).toHaveLength(1);

    await router.navigateByUrl('/ma-liste');
    expect(service.toasts()).toHaveLength(0);
  });
});
