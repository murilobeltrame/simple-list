import { TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';

import { GoogleProviderLinkError, LOGIN_AUTH_OPERATIONS, LoginService } from './login.service';

const mocks = {
  signInWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  signInWithRedirect: vi.fn(),
  getRedirectResult: vi.fn(),
  linkWithCredential: vi.fn(),
  googleCredentialFromError: vi.fn(),
  emailCredential: vi.fn(),
};

describe('login service', () => {
  const auth: { currentUser: unknown | null } = { currentUser: null };
  let service: LoginService;

  beforeEach(() => {
    vi.clearAllMocks();
    auth.currentUser = null;
    TestBed.configureTestingModule({
      providers: [
        LoginService,
        { provide: Auth, useValue: auth },
        { provide: LOGIN_AUTH_OPERATIONS, useValue: mocks },
      ],
    });
    service = TestBed.inject(LoginService);
  });

  it('signs in with accepted email credentials', async () => {
    const user = { uid: 'existing-user' };
    mocks.signInWithEmailAndPassword.mockResolvedValue({ user } as never);

    await expect(service.signInWithEmail('user@example.com', 'password')).resolves.toBe(user);
    expect(mocks.signInWithEmailAndPassword).toHaveBeenCalledWith(
      auth,
      'user@example.com',
      'password',
    );
  });

  it('surfaces rejected credentials and network failures for safe UI handling', async () => {
    const rejectedCredentials = { code: 'auth/invalid-credential', message: 'raw secret' };
    mocks.signInWithEmailAndPassword
      .mockRejectedValueOnce(rejectedCredentials)
      .mockRejectedValueOnce({ code: 'auth/network-request-failed' });

    await expect(service.signInWithEmail('user@example.com', 'bad-password')).rejects.toBe(
      rejectedCredentials,
    );
    await expect(service.signInWithEmail('user@example.com', 'password')).rejects.toMatchObject({
      code: 'auth/network-request-failed',
    });
  });

  it('returns a successfully authenticated Google user', async () => {
    const user = { uid: 'google-user' };
    mocks.signInWithPopup.mockResolvedValue({ user } as never);

    await expect(service.signInWithGoogle()).resolves.toEqual({ status: 'success', user });
  });

  it('treats a dismissed Google popup as cancellation', async () => {
    mocks.signInWithPopup.mockRejectedValue(
      Object.assign(new Error('popup closed'), { code: 'auth/popup-closed-by-user' }),
    );

    await expect(service.signInWithGoogle()).resolves.toEqual({ status: 'cancelled' });
  });

  it('uses redirect sign-in when the browser blocks a popup', async () => {
    mocks.signInWithPopup.mockRejectedValue(
      Object.assign(new Error('popup blocked'), { code: 'auth/popup-blocked' }),
    );
    mocks.signInWithRedirect.mockResolvedValue(undefined as never);

    await expect(service.signInWithGoogle()).resolves.toEqual({ status: 'redirecting' });
    expect(mocks.signInWithRedirect).toHaveBeenCalledOnce();
  });

  it('handles the completed Google redirect result', async () => {
    const user = { uid: 'redirect-user' };
    mocks.getRedirectResult.mockResolvedValue({ user } as never);

    await expect(service.completeGoogleRedirect()).resolves.toEqual({
      status: 'success',
      user,
    });

    mocks.getRedirectResult.mockResolvedValue(null);
    await expect(service.completeGoogleRedirect()).resolves.toBeNull();
  });

  it('retains a Google credential in memory for password-confirmed account linking', async () => {
    const pendingCredential = { providerId: 'google.com' };
    const user = { uid: 'existing-user', email: 'user@example.com' };
    mocks.signInWithPopup.mockRejectedValue(
      Object.assign(new Error('account collision'), {
        code: 'auth/account-exists-with-different-credential',
        customData: { email: 'user@example.com' },
      }),
    );
    mocks.googleCredentialFromError.mockReturnValue(pendingCredential as never);
    mocks.signInWithEmailAndPassword.mockResolvedValue({ user } as never);
    mocks.linkWithCredential.mockResolvedValue({ user } as never);

    await expect(service.signInWithGoogle()).resolves.toEqual({
      status: 'collision',
      email: 'user@example.com',
    });
    await expect(
      service.linkPendingGoogleCredential('user@example.com', 'existing-password'),
    ).resolves.toBe(user);
    expect(mocks.linkWithCredential).toHaveBeenCalledWith(user, pendingCredential);
  });

  it('does not silently merge a Google credential already linked to another account', async () => {
    const user = { uid: 'existing-user', email: 'user@example.com' };
    const credentialError = { code: 'auth/credential-already-in-use' };
    mocks.signInWithPopup.mockRejectedValue(
      Object.assign(new Error('account collision'), {
        code: 'auth/account-exists-with-different-credential',
        customData: { email: 'user@example.com' },
      }),
    );
    mocks.googleCredentialFromError.mockReturnValue({ providerId: 'google.com' } as never);
    mocks.signInWithEmailAndPassword.mockResolvedValue({ user } as never);
    mocks.linkWithCredential.mockRejectedValue(credentialError);

    await service.signInWithGoogle();
    await expect(
      service.linkPendingGoogleCredential('user@example.com', 'existing-password'),
    ).rejects.toBeInstanceOf(GoogleProviderLinkError);
  });

  it('does not link a pending Google credential to a different email account', async () => {
    mocks.signInWithPopup.mockRejectedValue(
      Object.assign(new Error('account collision'), {
        code: 'auth/account-exists-with-different-credential',
        customData: { email: 'user@example.com' },
      }),
    );
    mocks.googleCredentialFromError.mockReturnValue({ providerId: 'google.com' } as never);
    await service.signInWithGoogle();

    await expect(
      service.linkPendingGoogleCredential('other@example.com', 'password'),
    ).rejects.toThrow('account confirmation could not be completed');
    expect(mocks.signInWithEmailAndPassword).not.toHaveBeenCalled();
    expect(mocks.linkWithCredential).not.toHaveBeenCalled();
  });

  it('links password setup to the current Google account', async () => {
    const user = { uid: 'google-user', email: 'user@example.com' };
    auth.currentUser = user;
    mocks.emailCredential.mockReturnValue({ providerId: 'password' } as never);
    mocks.linkWithCredential.mockResolvedValue({ user } as never);

    await expect(service.linkPassword('new-password')).resolves.toBe(user);
    expect(mocks.linkWithCredential).toHaveBeenCalledWith(
      user,
      expect.objectContaining({ providerId: 'password' }),
    );
  });
});
