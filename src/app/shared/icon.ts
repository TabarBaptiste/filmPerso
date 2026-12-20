import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IconName =
  | 'search'
  | 'bookmark'
  | 'bookmark-filled'
  | 'check'
  | 'play'
  | 'close'
  | 'chevron-left'
  | 'chevron-right'
  | 'arrow-right'
  | 'external'
  | 'undo';

/** Icônes d'une seule couleur (trait 1,75 px) qui héritent de `currentColor`. */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="0 0 24 24"
      [attr.width]="size()"
      [attr.height]="size()"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      @switch (name()) {
        @case ('search') {
          <svg:circle cx="11" cy="11" r="6.5" />
          <svg:path d="m16 16 4.5 4.5" />
        }
        @case ('bookmark') {
          <svg:path d="M6.5 4h11v16l-5.5-4-5.5 4z" />
        }
        @case ('bookmark-filled') {
          <svg:path d="M6.5 4h11v16l-5.5-4-5.5 4z" fill="currentColor" />
        }
        @case ('check') {
          <svg:path d="m5 12.5 4.5 4.5L19 7.5" />
        }
        @case ('play') {
          <svg:path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
        }
        @case ('close') {
          <svg:path d="m6 6 12 12M18 6 6 18" />
        }
        @case ('chevron-left') {
          <svg:path d="m14.5 6-6 6 6 6" />
        }
        @case ('chevron-right') {
          <svg:path d="m9.5 6 6 6-6 6" />
        }
        @case ('arrow-right') {
          <svg:path d="M5 12h14m-5.5-5.5L19 12l-5.5 5.5" />
        }
        @case ('external') {
          <svg:path d="M14 5h5v5m0-5-8 8M18 14v5H5V6h5" />
        }
        @case ('undo') {
          <svg:path d="M9 7 4.5 11.5 9 16" />
          <svg:path d="M5 11.5h9.5a5 5 0 0 1 0 10H12" />
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
    }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(20);
}
