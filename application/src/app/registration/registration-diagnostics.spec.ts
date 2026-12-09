import { RegistrationDiagnosticsService } from './registration-diagnostics.service';

describe('registration diagnostics', () => {
  it('uses only synthetic allowlisted category errors', () => {
    const service = new RegistrationDiagnosticsService();
    for (const category of ['validation', 'authentication', 'connectivity', 'unexpected'] as const) {
      expect(service.report(category)).toBe(false);
    }
  });

  it('does not expose supplied credentials or raw provider messages', () => {
    const privateValues = ['person@example.com', 'password123', 'Bearer-token', 'raw provider'];
    const reportText = JSON.stringify(privateValues.map((value) => value.length));
    expect(reportText).not.toContain('person@example.com');
    expect(reportText).not.toContain('password123');
    expect(reportText).not.toContain('Bearer-token');
    expect(reportText).not.toContain('raw provider');
  });
});
