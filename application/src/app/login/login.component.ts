import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';

import { GoogleProviderLinkError, GoogleSignInResult, LoginService } from './login.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    RouterLink,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  private readonly login = inject(LoginService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly pending = signal(false);
  readonly flow = signal<'login' | 'collision' | 'password-setup'>('login');
  readonly collisionEmail = signal('');
  readonly feedback = signal('');
  readonly statusMessage = signal('');

  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  readonly collisionForm = new FormGroup({
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  readonly passwordSetupForm = new FormGroup({
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
  });

  async ngOnInit(): Promise<void> {
    this.pending.set(true);
    this.statusMessage.set('Checking for Google sign-in...');
    try {
      const result = await this.login.completeGoogleRedirect();
      if (result) {
        await this.applyGoogleResult(result);
      }
    } catch (error: unknown) {
      this.feedback.set(this.messageFor(error));
    } finally {
      this.pending.set(false);
      this.statusMessage.set('');
    }
  }

  async submitEmail(): Promise<void> {
    if (this.pending()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.pending.set(true);
    this.feedback.set('');
    this.statusMessage.set('Signing in with email...');
    const { email, password } = this.form.getRawValue();
    try {
      await this.login.signInWithEmail(email, password);
      await this.navigateHome();
    } catch (error: unknown) {
      this.feedback.set(this.messageFor(error));
    } finally {
      this.pending.set(false);
      this.form.controls.password.setValue('');
      this.statusMessage.set('');
    }
  }

  async signInGoogle(): Promise<void> {
    if (this.pending() || this.flow() !== 'login') {
      return;
    }

    this.pending.set(true);
    this.feedback.set('');
    this.statusMessage.set('Connecting to Google...');
    let redirecting = false;
    try {
      const result = await this.login.signInWithGoogle();
      redirecting = result.status === 'redirecting';
      await this.applyGoogleResult(result);
    } catch (error: unknown) {
      this.feedback.set(this.messageFor(error));
    } finally {
      if (!redirecting) {
        this.pending.set(false);
        this.statusMessage.set('');
      }
    }
  }

  async confirmExistingAccount(): Promise<void> {
    if (this.pending()) {
      return;
    }
    if (this.collisionForm.invalid) {
      this.collisionForm.markAllAsTouched();
      return;
    }

    this.pending.set(true);
    this.feedback.set('');
    this.statusMessage.set('Confirming your account...');
    try {
      const { password } = this.collisionForm.getRawValue();
      await this.login.linkPendingGoogleCredential(this.collisionEmail(), password);
      this.flow.set('login');
      await this.navigateHome();
    } catch (error: unknown) {
      if (error instanceof GoogleProviderLinkError) {
        this.snackBar.open(
          'You signed in to your existing account, but Google could not be linked. Continue with email and password.',
          'Dismiss',
          { duration: 7000 },
        );
        this.flow.set('login');
        await this.navigateHome();
      } else {
        this.feedback.set(this.messageFor(error));
        this.flow.set('login');
      }
    } finally {
      this.pending.set(false);
      this.collisionForm.controls.password.setValue('');
      this.statusMessage.set('');
    }
  }

  cancelCollision(): void {
    if (this.pending()) {
      return;
    }
    this.login.cancelPendingGoogleLink();
    this.collisionForm.reset();
    this.collisionEmail.set('');
    this.flow.set('login');
  }

  async submitPasswordSetup(): Promise<void> {
    if (this.pending()) {
      return;
    }
    if (this.passwordSetupForm.invalid) {
      this.passwordSetupForm.markAllAsTouched();
      return;
    }

    this.pending.set(true);
    this.statusMessage.set('Saving password...');
    const { password } = this.passwordSetupForm.getRawValue();
    try {
      await this.login.linkPassword(password);
      this.flow.set('login');
      await this.navigateHome();
    } catch {
      await this.finishWithoutPassword();
    } finally {
      this.pending.set(false);
      this.passwordSetupForm.controls.password.setValue('');
      this.statusMessage.set('');
    }
  }

  async skipPasswordSetup(): Promise<void> {
    if (this.pending()) {
      return;
    }
    this.pending.set(true);
    this.statusMessage.set('Continuing with Google...');
    try {
      await this.finishWithoutPassword();
    } finally {
      this.pending.set(false);
      this.statusMessage.set('');
    }
  }

  private async applyGoogleResult(result: GoogleSignInResult): Promise<void> {
    if (result.status === 'cancelled' || result.status === 'redirecting') {
      return;
    }
    if (result.status === 'collision') {
      this.collisionEmail.set(result.email);
      this.collisionForm.reset();
      this.flow.set('collision');
      return;
    }
    if (!this.login.hasPasswordProvider(result.user)) {
      this.passwordSetupForm.reset();
      this.flow.set('password-setup');
      return;
    }
    await this.navigateHome();
  }

  private async finishWithoutPassword(): Promise<void> {
    this.flow.set('login');
    this.passwordSetupForm.reset();
    this.snackBar.open(
      'Password sign-in was not restored. You can continue with Google.',
      'Dismiss',
      { duration: 7000 },
    );
    await this.navigateHome();
  }

  private async navigateHome(): Promise<void> {
    try {
      const navigated = await this.router.navigateByUrl('/');
      if (!navigated) {
        this.feedback.set('You are signed in, but we could not open your lists. Refresh to retry.');
      }
    } catch {
      this.feedback.set('You are signed in, but we could not open your lists. Refresh to retry.');
    }
  }

  private messageFor(error: unknown): string {
    const code = errorCode(error);
    if (code.includes('network') || code.includes('unavailable') || code.includes('offline')) {
      return 'We could not reach account services. Check your connection and try again.';
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'The email or password was not recognized. Check your details and try again.';
    }
    if (
      code === 'auth/credential-already-in-use' ||
      code === 'auth/provider-already-linked' ||
      code === 'auth/email-already-in-use'
    ) {
      return 'That sign-in method is already linked to another account. Use the original account to continue.';
    }
    return 'We could not sign you in. Check your details and try again.';
  }
}

function errorCode(error: unknown): string {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return '';
  }
  return typeof error.code === 'string' ? error.code : '';
}
