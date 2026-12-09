import { inject, Injectable, InjectionToken } from '@angular/core';
import {
  Auth,
  EmailAuthProvider,
  GoogleAuthProvider,
  getRedirectResult,
  linkWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
} from '@angular/fire/auth';
import type { OAuthCredential, User } from '@angular/fire/auth';
import { FirebaseError } from 'firebase/app';

export class GoogleProviderLinkError extends Error {
  constructor() {
    super('The existing account was authenticated, but Google could not be linked.');
  }
}

export interface LoginAuthOperations {
  signInWithEmailAndPassword: typeof signInWithEmailAndPassword;
  signInWithPopup: typeof signInWithPopup;
  signInWithRedirect: typeof signInWithRedirect;
  getRedirectResult: typeof getRedirectResult;
  linkWithCredential: typeof linkWithCredential;
  googleCredentialFromError: typeof GoogleAuthProvider.credentialFromError;
  emailCredential: typeof EmailAuthProvider.credential;
}

export const LOGIN_AUTH_OPERATIONS = new InjectionToken<LoginAuthOperations>(
  'Login auth operations',
  {
    providedIn: 'root',
    factory: () => ({
      signInWithEmailAndPassword,
      signInWithPopup,
      signInWithRedirect,
      getRedirectResult,
      linkWithCredential,
      googleCredentialFromError: GoogleAuthProvider.credentialFromError,
      emailCredential: EmailAuthProvider.credential,
    }),
  },
);

export type GoogleSignInResult =
  | { status: 'success'; user: User }
  | { status: 'collision'; email: string }
  | { status: 'cancelled' }
  | { status: 'redirecting' };

@Injectable({ providedIn: 'root' })
export class LoginService {
  private readonly auth = inject(Auth);
  private readonly authOperations = inject(LOGIN_AUTH_OPERATIONS);
  private pendingGoogleCredential: OAuthCredential | null = null;
  private pendingGoogleEmail: string | null = null;

  async signInWithEmail(email: string, password: string): Promise<User> {
    const result = await this.authOperations.signInWithEmailAndPassword(this.auth, email, password);
    return result.user;
  }

  async signInWithGoogle(): Promise<GoogleSignInResult> {
    this.clearPendingGoogleCredential();
    const provider = new GoogleAuthProvider();

    try {
      const result = await this.authOperations.signInWithPopup(this.auth, provider);
      return { status: 'success', user: result.user };
    } catch (error: unknown) {
      const code = errorCode(error);
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return { status: 'cancelled' };
      }
      if (code === 'auth/account-exists-with-different-credential') {
        return this.retainPendingGoogleCredential(error);
      }
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await this.authOperations.signInWithRedirect(this.auth, provider);
        return { status: 'redirecting' };
      }
      throw error;
    }
  }

  async completeGoogleRedirect(): Promise<GoogleSignInResult | null> {
    try {
      const result = await this.authOperations.getRedirectResult(this.auth);
      return result ? { status: 'success', user: result.user } : null;
    } catch (error: unknown) {
      if (errorCode(error) === 'auth/account-exists-with-different-credential') {
        return this.retainPendingGoogleCredential(error);
      }
      if (
        errorCode(error) === 'auth/popup-closed-by-user' ||
        errorCode(error) === 'auth/cancelled-popup-request'
      ) {
        return { status: 'cancelled' };
      }
      throw error;
    }
  }

  async linkPendingGoogleCredential(email: string, password: string): Promise<User> {
    const credential = this.pendingGoogleCredential;
    const pendingEmail = this.pendingGoogleEmail;
    this.clearPendingGoogleCredential();

    if (!credential || !pendingEmail || normalizeEmail(email) !== normalizeEmail(pendingEmail)) {
      throw new Error('The account confirmation could not be completed. Start sign-in again.');
    }

    const result = await this.authOperations.signInWithEmailAndPassword(this.auth, email, password);
    try {
      const linked = await this.authOperations.linkWithCredential(result.user, credential);
      return linked.user;
    } catch {
      throw new GoogleProviderLinkError();
    }
  }

  cancelPendingGoogleLink(): void {
    this.clearPendingGoogleCredential();
  }

  async linkPassword(password: string): Promise<User> {
    const user = this.auth.currentUser;
    if (!user?.email) {
      throw new Error('The signed-in account does not have an email address for password setup.');
    }

    const credential = this.authOperations.emailCredential(user.email, password);
    const linked = await this.authOperations.linkWithCredential(user, credential);
    return linked.user;
  }

  hasPasswordProvider(user: User): boolean {
    return user.providerData.some((provider) => provider.providerId === 'password');
  }

  private retainPendingGoogleCredential(error: unknown): GoogleSignInResult {
    if (!isFirebaseError(error)) {
      throw error;
    }

    const email = errorEmail(error);
    const credential = this.authOperations.googleCredentialFromError(error);
    if (!email || !credential) {
      throw error;
    }

    this.pendingGoogleCredential = credential;
    this.pendingGoogleEmail = email;
    return { status: 'collision', email };
  }

  private clearPendingGoogleCredential(): void {
    this.pendingGoogleCredential = null;
    this.pendingGoogleEmail = null;
  }
}

function isFirebaseError(error: unknown): error is FirebaseError {
  return error instanceof Error && 'code' in error && typeof error.code === 'string';
}

function errorCode(error: unknown): string {
  return isFirebaseError(error) ? error.code : '';
}

function errorEmail(error: FirebaseError): string | null {
  const customData: unknown = error.customData;
  if (typeof customData !== 'object' || customData === null || !('email' in customData)) {
    return null;
  }
  const email = customData.email;
  return typeof email === 'string' ? email : null;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
