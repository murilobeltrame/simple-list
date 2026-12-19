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
  return { Auth, authState: mocks.authState, signOut: mocks.signOut };
});

@Component({ template: 'Login' })
class LoginTestComponent {}

describe('home signed-out routing', () => {
  it('redirects confirmed signed-out entries and hides signed-in content', async () => {
    const subject = new Subject<unknown | null>();
    mocks.authState.mockReturnValue(subject.asObservable());

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([
          { path: '', component: HomeComponent },
          { path: 'login', component: LoginTestComponent },
        ]),
        { provide: Auth, useValue: { currentUser: null } },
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

    const fixture = TestBed.createComponent(HomeComponent);
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture.detectChanges();

    subject.next(null);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="logout-button"]')).toBeFalsy();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login', { replaceUrl: true });
  });
});
