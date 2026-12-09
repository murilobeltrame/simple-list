import { TestBed } from '@angular/core/testing';
import { deleteApp, initializeApp } from '@angular/fire/app';
import {
  Auth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  linkWithCredential,
} from '@angular/fire/auth';
import { FirebaseError } from 'firebase/app';

import { environment } from '../../environments/environment';
import { LoginService } from './login.service';

describe.skipIf(!environment.useAuthEmulator)('login Auth emulator integration', () => {
  it('signs in an existing synthetic account with the same Firebase user ID', async () => {
    const app = initializeApp(
      {
        apiKey: 'demo',
        authDomain: 'demo-simple-list.firebaseapp.com',
        projectId: 'demo-simple-list',
      },
      `login-test-${Date.now()}`,
    );
    const auth = getAuth(app);
    connectAuthEmulator(auth, environment.authEmulatorUrl, { disableWarnings: true });

    try {
      await TestBed.configureTestingModule({
        providers: [LoginService, { provide: Auth, useValue: auth }],
      }).compileComponents();
      const login = TestBed.inject(LoginService);
      const email = `login-test-${Date.now()}@example.test`;
      const password = 'synthetic-password';
      const created = await createUserWithEmailAndPassword(auth, email, password);
      const signedIn = await login.signInWithEmail(email, password);

      expect(signedIn.uid).toBe(created.user.uid);
    } finally {
      await deleteApp(app);
    }
  });

  it('keeps the existing user ID when the emulator accepts a synthetic Google credential', async ({
    skip,
  }) => {
    const app = initializeApp(
      {
        apiKey: 'demo',
        authDomain: 'demo-simple-list.firebaseapp.com',
        projectId: 'demo-simple-list',
      },
      `login-link-test-${Date.now()}`,
    );
    const auth = getAuth(app);
    connectAuthEmulator(auth, environment.authEmulatorUrl, { disableWarnings: true });

    try {
      const email = `login-link-test-${Date.now()}@example.test`;
      const created = await createUserWithEmailAndPassword(auth, email, 'synthetic-password');
      try {
        const linked = await linkWithCredential(
          created.user,
          GoogleAuthProvider.credential('synthetic-google-id-token'),
        );
        expect(linked.user.uid).toBe(created.user.uid);
      } catch (error: unknown) {
        if (error instanceof FirebaseError && error.code === 'auth/invalid-credential') {
          skip(
            'The Auth emulator does not accept synthetic Google credentials in this environment.',
          );
        }
        throw error;
      }
    } finally {
      await deleteApp(app);
    }
  });
});
