import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter, Router } from '@angular/router';

import { LoginComponent } from './login.component';
import { GoogleProviderLinkError, LoginService } from './login.service';

describe('login component', () => {
  const login = {
    signInWithEmail: vi.fn(),
    signInWithGoogle: vi.fn(),
    completeGoogleRedirect: vi.fn(),
    linkPendingGoogleCredential: vi.fn(),
    cancelPendingGoogleLink: vi.fn(),
    linkPassword: vi.fn(),
    hasPasswordProvider: vi.fn().mockReturnValue(false),
  };
  beforeEach(async () => {
    vi.resetAllMocks();
    login.completeGoogleRedirect.mockResolvedValue(null);
    login.hasPasswordProvider.mockReturnValue(false);
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: LoginService, useValue: login }],
    }).compileComponents();
  });

  async function createLogin() {
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('shows required and malformed email/password feedback without authenticating', async () => {
    const fixture = await createLogin();

    await fixture.componentInstance.submitEmail();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Email is required.');
    expect(fixture.nativeElement.textContent).toContain('Password is required.');
    expect(login.signInWithEmail).not.toHaveBeenCalled();

    fixture.componentInstance.form.controls.email.setValue('not-an-email');
    fixture.componentInstance.form.controls.password.setValue('password');
    await fixture.componentInstance.submitEmail();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Enter a valid email address.');
    expect(login.signInWithEmail).not.toHaveBeenCalled();
  });

  it('routes to home after email authentication succeeds', async () => {
    login.signInWithEmail.mockResolvedValue({ uid: 'signed-in-user', providerData: [] });
    const fixture = await createLogin();
    const router = TestBed.inject(Router);
    const navigation = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture.componentInstance.form.setValue({ email: 'user@example.com', password: 'password' });

    await fixture.componentInstance.submitEmail();

    expect(login.signInWithEmail).toHaveBeenCalledWith('user@example.com', 'password');
    expect(navigation).toHaveBeenCalledWith('/');
  });

  it('prevents a second email request while the first is pending', async () => {
    let resolveSignIn: ((value: { uid: string; providerData: never[] }) => void) | undefined;
    login.signInWithEmail.mockReturnValue(
      new Promise((resolve) => {
        resolveSignIn = resolve;
      }),
    );
    const fixture = await createLogin();
    fixture.componentInstance.form.setValue({ email: 'user@example.com', password: 'password' });

    const first = fixture.componentInstance.submitEmail();
    await fixture.componentInstance.submitEmail();

    expect(login.signInWithEmail).toHaveBeenCalledTimes(1);
    resolveSignIn?.({ uid: 'signed-in-user', providerData: [] });
    await first;
  });

  it('offers the password-confirmation step when Google linking requires it', async () => {
    login.signInWithGoogle.mockResolvedValue({ status: 'collision', email: 'user@example.com' });
    const fixture = await createLogin();

    await fixture.componentInstance.signInGoogle();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Confirm your existing account');
    expect(fixture.nativeElement.textContent).toContain('user@example.com');
  });

  it('links Google after the existing account is confirmed', async () => {
    login.signInWithGoogle.mockResolvedValue({ status: 'collision', email: 'user@example.com' });
    login.linkPendingGoogleCredential.mockResolvedValue({
      uid: 'existing-user',
      providerData: [{ providerId: 'password' }, { providerId: 'google.com' }],
    });
    const fixture = await createLogin();
    const router = TestBed.inject(Router);
    const navigation = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    await fixture.componentInstance.signInGoogle();
    fixture.componentInstance.collisionForm.controls.password.setValue('existing-password');
    await fixture.componentInstance.confirmExistingAccount();

    expect(login.linkPendingGoogleCredential).toHaveBeenCalledWith(
      'user@example.com',
      'existing-password',
    );
    expect(navigation).toHaveBeenCalledWith('/');
  });

  it('offers password setup after Google sign-in when no password provider remains', async () => {
    login.signInWithGoogle.mockResolvedValue({
      status: 'success',
      user: { uid: 'google-user', providerData: [{ providerId: 'google.com' }] },
    });
    const fixture = await createLogin();

    await fixture.componentInstance.signInGoogle();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Set a password');
  });

  it('keeps cancellation retryable and reports a safe message on sign-in failure', async () => {
    login.signInWithGoogle.mockResolvedValue({ status: 'cancelled' });
    const fixture = await createLogin();
    await fixture.componentInstance.signInGoogle();
    expect(fixture.componentInstance.flow()).toBe('login');

    login.signInWithEmail.mockRejectedValue({
      code: 'auth/internal-error',
      message: 'raw provider details',
    });
    fixture.componentInstance.form.setValue({ email: 'user@example.com', password: 'password' });
    await fixture.componentInstance.submitEmail();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('raw provider details');
    expect(fixture.nativeElement.textContent).toContain('We could not sign you in');

    const router = TestBed.inject(Router);
    const navigation = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    login.signInWithEmail.mockResolvedValue({ uid: 'retry-user', providerData: [] });
    fixture.componentInstance.form.controls.password.setValue('password');
    await fixture.componentInstance.submitEmail();
    expect(navigation).toHaveBeenCalledWith('/');
  });

  it('routes home after password setup is skipped while preserving the Google session', async () => {
    login.signInWithGoogle.mockResolvedValue({
      status: 'success',
      user: { uid: 'google-user', providerData: [{ providerId: 'google.com' }] },
    });
    const snackBarOpen = vi.spyOn(MatSnackBar.prototype, 'open').mockReturnValue(null as never);
    const fixture = await createLogin();
    const router = TestBed.inject(Router);
    const navigation = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    await fixture.componentInstance.signInGoogle();
    expect(fixture.componentInstance.flow()).toBe('password-setup');
    expect(fixture.componentInstance.pending()).toBe(false);
    await fixture.componentInstance.skipPasswordSetup();

    expect(fixture.componentInstance.flow()).toBe('login');
    expect(navigation).toHaveBeenCalledWith('/');
    expect(snackBarOpen).toHaveBeenCalledWith(
      'Password sign-in was not restored. You can continue with Google.',
      'Dismiss',
      expect.any(Object),
    );
  });

  it('keeps the Google session and reports when password setup fails', async () => {
    login.signInWithGoogle.mockResolvedValue({
      status: 'success',
      user: { uid: 'google-user', providerData: [{ providerId: 'google.com' }] },
    });
    login.linkPassword.mockRejectedValue({ code: 'auth/weak-password', message: 'raw details' });
    const snackBarOpen = vi.spyOn(MatSnackBar.prototype, 'open').mockReturnValue(null as never);
    const fixture = await createLogin();
    const router = TestBed.inject(Router);
    const navigation = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    await fixture.componentInstance.signInGoogle();
    fixture.componentInstance.passwordSetupForm.controls.password.setValue('long-enough-password');
    await fixture.componentInstance.submitPasswordSetup();

    expect(login.linkPassword).toHaveBeenCalledWith('long-enough-password');
    expect(navigation).toHaveBeenCalledWith('/');
    expect(snackBarOpen).toHaveBeenCalledWith(
      'Password sign-in was not restored. You can continue with Google.',
      'Dismiss',
      expect.any(Object),
    );
  });

  it('preserves the authenticated existing account if Google linking fails', async () => {
    login.signInWithGoogle.mockResolvedValue({ status: 'collision', email: 'user@example.com' });
    login.linkPendingGoogleCredential.mockRejectedValue(new GoogleProviderLinkError());
    const snackBarOpen = vi.spyOn(MatSnackBar.prototype, 'open').mockReturnValue(null as never);
    const fixture = await createLogin();
    const router = TestBed.inject(Router);
    const navigation = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    await fixture.componentInstance.signInGoogle();
    fixture.componentInstance.collisionForm.controls.password.setValue('existing-password');
    await fixture.componentInstance.confirmExistingAccount();

    expect(navigation).toHaveBeenCalledWith('/');
    expect(snackBarOpen).toHaveBeenCalledWith(
      expect.stringContaining('Google could not be linked'),
      'Dismiss',
      expect.any(Object),
    );
  });
});
