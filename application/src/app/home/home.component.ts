import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Auth, authState } from '@angular/fire/auth';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly auth = inject(Auth);
  readonly initialized = signal(false);
  readonly signedIn = signal(false);

  constructor() {
    authState(this.auth)
      .pipe(takeUntilDestroyed())
      .subscribe((user) => {
        this.initialized.set(true);
        this.signedIn.set(user !== null);
      });
  }
}
