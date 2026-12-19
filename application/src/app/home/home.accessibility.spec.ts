import * as axe from 'axe-core';
import { TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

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

describe('home accessibility', () => {
  it('has no automated AXE violations in the signed-in home', async () => {
    mocks.authState.mockReturnValue(new BehaviorSubject({ uid: 'test-user' }).asObservable());
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: { currentUser: { uid: 'test-user' } } },
        {
          provide: ListService,
          useValue: {
            watchLists: () => new BehaviorSubject([]).asObservable(),
            createList: vi.fn(),
            deleteList: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    document.body.append(fixture.nativeElement);

    const results = await axe.run(document.body);
    expect(results.violations).toEqual([]);
    document.body.replaceChildren();
  });
});
