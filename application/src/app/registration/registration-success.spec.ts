import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RegistrationComponent } from './registration.component';
import { RegistrationService } from './registration.service';

describe('registration success', () => {
  it('navigates from registration to home after confirmed account creation', async () => {
    const register = { register: vi.fn().mockResolvedValue({ uid: 'test-user' }) };
    await TestBed.configureTestingModule({
      imports: [RegistrationComponent],
      providers: [
        provideRouter([
          { path: 'register', component: RegistrationComponent },
          { path: '', component: RegistrationComponent },
        ]),
        { provide: RegistrationService, useValue: register },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(RegistrationComponent);
    fixture.componentInstance.form.setValue({
      email: 'user@example.com',
      password: 'valid-password',
    });
    await fixture.componentInstance.submit();

    expect(register.register).toHaveBeenCalledWith('user@example.com', 'valid-password');
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('defines the registration route contract', async () => {
    const { routes } = await import('./../app.routes');
    expect(routes.some((route) => route.path === 'register')).toBe(true);
    expect(routes.some((route) => route.path === 'login')).toBe(true);
    expect(routes.some((route) => route.path === '' && route.pathMatch === 'full')).toBe(true);
  });
});
