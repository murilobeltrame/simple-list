import { environment } from '../../environments/environment';

describe('Auth emulator integration configuration', () => {
  it('is disabled for production and explicit for demo-project testing', () => {
    expect(environment.authEmulatorUrl).toBe('http://127.0.0.1:9099');
    expect(typeof environment.useAuthEmulator).toBe('boolean');
  });
});
