import { environment } from '../../environments/environment';

describe('Auth emulator configuration', () => {
  it('requires an explicit setting and uses the local emulator URL', () => {
    expect(typeof environment.useAuthEmulator).toBe('boolean');
    expect(environment.authEmulatorUrl).toBe('http://127.0.0.1:9099');
  });
});
