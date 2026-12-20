import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Message d'état (erreur, liste vide) avec une action facultative. */
@Component({
  selector: 'app-state-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="state__title">{{ title() }}</p>
    @if (detail()) {
      <p class="state__detail">{{ detail() }}</p>
    }
    @if (actionLabel()) {
      <button type="button" class="button" (click)="action.emit()">{{ actionLabel() }}</button>
    }
    <ng-content />
  `,
  host: { role: 'status' },
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: 0.75rem;
      padding: 3rem 0;
      max-width: 36rem;
    }
    .state__title {
      font-size: var(--text-xl);
      font-weight: 650;
      letter-spacing: -0.02em;
    }
    .state__detail {
      color: var(--ink-2);
    }
  `,
})
export class StateMessage {
  readonly title = input.required<string>();
  readonly detail = input<string | null>(null);
  readonly actionLabel = input<string | null>(null);
  readonly action = output<void>();
}
