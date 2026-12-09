import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { FirebaseError } from 'firebase/app';

import { RegistrationDiagnosticsService, FailureCategory } from './registration-diagnostics.service';
import { RegistrationService } from './registration.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.css',
})
export class RegistrationComponent {
  private readonly registration = inject(RegistrationService);
  private readonly diagnostics = inject(RegistrationDiagnosticsService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly pending = signal(false);
  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
  });

  async submit(): Promise<void> {
    if (this.pending()) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.showFailure('validation', 'Enter a valid email and a password of at least 6 characters.');
      return;
    }

    this.pending.set(true);
    const { email, password } = this.form.getRawValue();

    try {
      await this.registration.register(email, password);
      await this.router.navigateByUrl('/');
    } catch (error: unknown) {
      const category = this.categoryFor(error);
      const message = this.messageFor(error);
      this.showFailure(category, message);
    } finally {
      this.pending.set(false);
    }
  }

  private categoryFor(error: unknown): FailureCategory {
    if (!(error instanceof Error)) {
      return 'unexpected';
    }
    const code = (error as FirebaseError).code ?? '';
    if (code.includes('network') || code.includes('unavailable') || code.includes('offline')) {
      return 'connectivity';
    }
    if (code.startsWith('auth/')) {
      return 'authentication';
    }
    return 'unexpected';
  }

  private messageFor(error: unknown): string {
    const code = (error instanceof Error ? (error as FirebaseError).code : undefined) ?? '';
    if (code.includes('network') || code.includes('unavailable')) {
      return 'We could not reach account services. Check your connection and try again.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'That email is already associated with an account. Try another email or sign in.';
    }
    if (code === 'auth/weak-password') {
      return 'That password does not meet the account requirements. Choose a stronger password.';
    }
    if (code.startsWith('auth/')) {
      return 'We could not create the account. Check your details and try again.';
    }
    return 'Something went wrong while creating the account. Please try again.';
  }

  private showFailure(category: FailureCategory, message: string): void {
    this.diagnostics.report(category);
    this.snackBar.open(message, 'Dismiss', { duration: 7000 });
  }
}
