import { ChangeDetectionStrategy, Component, Injectable, inject, signal } from '@angular/core';
import { Icon } from './icon';

export interface Toast {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
}

/** Messages courts en bas d'écran, annoncés aux lecteurs d'écran. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  readonly toasts = signal<Toast[]>([]);

  show(message: string, action?: Toast['action'], durationMs = 6000): void {
    const toast: Toast = { id: this.nextId++, message, action };
    // Un seul message à la fois : le plus récent remplace les autres.
    this.toasts().forEach((t) => this.dismiss(t.id));
    this.toasts.set([toast]);
    this.timers.set(
      toast.id,
      setTimeout(() => this.dismiss(toast.id), durationMs),
    );
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  run(toast: Toast): void {
    toast.action?.run();
    this.dismiss(toast.id);
  }
}

@Component({
  selector: 'app-toasts',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toasts" role="status" aria-live="polite">
      @for (toast of service.toasts(); track toast.id) {
        <div class="toast">
          <span>{{ toast.message }}</span>
          @if (toast.action; as action) {
            <button type="button" class="toast__action" (click)="service.run(toast)">
              <app-icon name="undo" [size]="18" />
              {{ action.label }}
            </button>
          }
          <button
            type="button"
            class="icon-button icon-button--small"
            aria-label="Fermer le message"
            (click)="service.dismiss(toast.id)"
          >
            <app-icon name="close" [size]="18" />
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toasts {
      position: fixed;
      inset: auto 0 max(1rem, env(safe-area-inset-bottom)) 0;
      display: grid;
      justify-items: center;
      padding-inline: 1rem;
      pointer-events: none;
      z-index: 50;
    }
    .toast {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      max-width: 34rem;
      padding: 0.5rem 0.5rem 0.5rem 1rem;
      border-radius: var(--radius);
      background: var(--ink);
      color: var(--bg);
      box-shadow: 0 18px 40px rgb(0 0 0 / 0.45);
      animation: rise 0.18s ease-out;
    }
    .toast .icon-button {
      color: inherit;
    }
    .toast__action {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.4rem 0.65rem;
      border-radius: 6px;
      font-weight: 600;
      color: inherit;
      background: rgb(0 0 0 / 0.08);
    }
    .toast__action:hover {
      background: rgb(0 0 0 / 0.14);
    }
    @keyframes rise {
      from {
        transform: translateY(8px);
        opacity: 0;
      }
    }
  `,
})
export class Toasts {
  protected readonly service = inject(ToastService);
}
