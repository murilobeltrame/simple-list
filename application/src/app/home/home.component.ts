import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Auth, authState, signOut } from '@angular/fire/auth';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatToolbarModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private navigationPending = false;
  readonly initialized = signal(false);
  readonly signedIn = signal(false);
  readonly logoutPending = signal(false);
  readonly logoutError = signal(false);
  readonly navigationError = signal(false);

  constructor() {
    authState(this.auth)
      .pipe(takeUntilDestroyed())
      .subscribe((user) => {
        this.initialized.set(true);
        this.signedIn.set(user !== null);
        if (user === null) {
          this.logoutPending.set(false);
          void this.navigateToLogin();
        }
      });
  }

  async logout(): Promise<void> {
    if (this.logoutPending() || !this.signedIn()) {
      return;
    }

    if (this.auth.currentUser === null) {
      this.initialized.set(true);
      this.signedIn.set(false);
      await this.navigateToLogin();
      return;
    }

    this.logoutPending.set(true);
    this.logoutError.set(false);
    try {
      await signOut(this.auth);
      this.signedIn.set(false);
      await this.navigateToLogin();
    } catch {
      if (this.auth.currentUser === null) {
        this.signedIn.set(false);
        await this.navigateToLogin();
      } else {
        this.logoutError.set(true);
      }
    } finally {
      this.logoutPending.set(false);
    }
  }

  async retryNavigation(): Promise<void> {
    await this.navigateToLogin();
  }

  private async navigateToLogin(): Promise<void> {
    if (this.navigationPending || this.router.url === '/login') {
      return;
    }

    this.navigationPending = true;
    this.navigationError.set(false);
    try {
      const reachedLogin = await this.router.navigateByUrl('/login', { replaceUrl: true });
      if (!reachedLogin) {
        this.navigationError.set(true);
      }
    } catch {
      this.navigationError.set(true);
    } finally {
      this.navigationPending = false;
    }
  }
}
