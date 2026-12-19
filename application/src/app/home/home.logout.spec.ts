import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';
import { provideRouter, Router } from '@angular/router';
import { of, Subject } from 'rxjs';

import { ListService } from '../lists/list.service';
import { HomeComponent } from './home.component';

const mocks = vi.hoisted(() => ({
  authState: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('@angular/fire/auth', () => {
  class Auth {}
  return {
    Auth,
    authState: mocks.authState,
    signOut: mocks.signOut,
  };
});

@Component({ template: 'Login' })
class LoginTestComponent {}

describe('home logout', () => {
  let authStateSubject: Subject<unknown | null>;
  let auth: { currentUser: unknown | null };

  beforeEach(async () => {
    authStateSubject = new Subject<unknown | null>();
    auth = { currentUser: { uid: 'test-user' } };
    mocks.authState.mockReturnValue(authStateSubject.asObservable());
    mocks.signOut.mockReset();

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([
          { path: '', component: HomeComponent },
          { path: 'login', component: LoginTestComponent },
        ]),
        { provide: Auth, useValue: auth },
        {
          provide: ListService,
          useValue: {
            watchLists: () => of([]),
            createList: vi.fn(),
            deleteList: vi.fn(),
          },
        },
      ],
    }).compileComponents();
  });

  it('keeps unresolved and signed-in content behind the session state', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Checking your session');

    authStateSubject.next({ uid: 'test-user' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="logout-button"]')).toBeTruthy();

    authStateSubject.next(null);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-testid="logout-button"]')).toBeNull();
  });

  it('signs out once while pending and retries an active-session failure', async () => {
    mocks.signOut
      .mockRejectedValueOnce(new Error('raw provider message'))
      .mockResolvedValueOnce(undefined);
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    authStateSubject.next({ uid: 'test-user' });
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const first = fixture.componentInstance.logout();
    const repeated = fixture.componentInstance.logout();
    await first;
    await repeated;
    fixture.detectChanges();

    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.textContent).toContain('We could not log you out');

    await fixture.componentInstance.logout();
    fixture.detectChanges();
    expect(mocks.signOut).toHaveBeenCalledTimes(2);
  });

  it('handles navigation failure separately and can retry it', async () => {
    mocks.signOut.mockResolvedValue(undefined);
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    authStateSubject.next({ uid: 'test-user' });
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl')
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);

    auth.currentUser = null;
    await fixture.componentInstance.logout();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('We could not open the login page');

    await fixture.componentInstance.retryNavigation();
    expect(router.navigateByUrl).toHaveBeenCalledTimes(2);
  });
});
