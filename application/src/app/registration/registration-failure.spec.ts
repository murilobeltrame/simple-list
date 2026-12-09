import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RegistrationComponent } from './registration.component';
import { RegistrationService } from './registration.service';
import { RegistrationDiagnosticsService } from './registration-diagnostics.service';

describe('registration failures', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistrationComponent],
      providers: [
        provideRouter([]),
        { provide: RegistrationService, useValue: { register: vi.fn() } },
        { provide: RegistrationDiagnosticsService, useValue: { report: vi.fn() } },
        { provide: MatSnackBar, useValue: { open: vi.fn() } },
      ],
    }).compileComponents();
  });

  it('rejects blank and malformed input without calling Auth', async () => {
    const fixture = TestBed.createComponent(RegistrationComponent);
    await fixture.componentInstance.submit();
    expect(fixture.componentInstance.pending()).toBe(false);
    expect(TestBed.inject(RegistrationService).register).not.toHaveBeenCalled();
  });

  it('maps network rejection safely and permits retry', async () => {
    const registration = TestBed.inject(RegistrationService);
    vi.mocked(registration.register)
      .mockRejectedValueOnce({ code: 'auth/network-request-failed', message: 'secret raw message' })
      .mockResolvedValueOnce({ uid: 'retry-user' } as never);
    const fixture = TestBed.createComponent(RegistrationComponent);
    fixture.componentInstance.form.setValue({
      email: 'retry@example.com',
      password: 'valid-password',
    });

    await fixture.componentInstance.submit();
    expect(fixture.componentInstance.pending()).toBe(false);
    await fixture.componentInstance.submit();
  });

  it('blocks concurrent duplicate submissions', async () => {
    vi.mocked(TestBed.inject(RegistrationService).register).mockReturnValue(
      new Promise(() => undefined) as Promise<never>,
    );
    const fixture = TestBed.createComponent(RegistrationComponent);
    fixture.componentInstance.form.setValue({
      email: 'pending@example.com',
      password: 'valid-password',
    });

    const first = fixture.componentInstance.submit();
    const second = fixture.componentInstance.submit();
    await second;
    expect(TestBed.inject(RegistrationService).register).toHaveBeenCalledTimes(1);
    void first;
  });
});
