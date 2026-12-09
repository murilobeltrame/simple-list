import * as axe from 'axe-core';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter } from '@angular/router';
import { LoginComponent } from '../login/login.component';
import { LoginService } from '../login/login.service';
import { RegistrationComponent } from '../registration/registration.component';
import { RegistrationService } from './registration.service';
import { RegistrationDiagnosticsService } from './registration-diagnostics.service';

describe('registration accessibility', () => {
  it('has no automated AXE violations in login and registration views', async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent, RegistrationComponent],
      providers: [
        provideRouter([]),
        {
          provide: LoginService,
          useValue: {
            completeGoogleRedirect: vi.fn().mockResolvedValue(null),
            hasPasswordProvider: vi.fn().mockReturnValue(true),
          },
        },
        { provide: MatSnackBar, useValue: { open: vi.fn() } },
        { provide: RegistrationService, useValue: { register: vi.fn() } },
        { provide: RegistrationDiagnosticsService, useValue: { report: vi.fn() } },
      ],
    }).compileComponents();

    const login = TestBed.createComponent(LoginComponent);
    login.detectChanges();
    document.body.append(login.nativeElement);
    let results = await axe.run(document.body);
    expect(results.violations).toEqual([]);

    document.body.replaceChildren();
    const registration = TestBed.createComponent(RegistrationComponent);
    registration.detectChanges();
    document.body.append(registration.nativeElement);
    results = await axe.run(document.body);
    expect(results.violations).toEqual([]);
  });
});
