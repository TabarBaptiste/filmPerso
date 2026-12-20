import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GenreStore } from '../../core/genre.store';
import { FeaturedHero } from '../../shared/featured-hero';
import { ListRail } from '../../shared/list-rail';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, FeaturedHero, ListRail],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export default class HomePage {
  protected readonly genres = inject(GenreStore);
}
