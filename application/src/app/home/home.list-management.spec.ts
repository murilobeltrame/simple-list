import * as axe from 'axe-core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';
import { provideRouter } from '@angular/router';
import { BehaviorSubject, Subject } from 'rxjs';

import type { ListRecord } from '../lists/list.model';
import { ListService } from '../lists/list.service';
import { HomeComponent } from './home.component';

const authMocks = vi.hoisted(() => ({
  authState: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('@angular/fire/auth', () => {
  class Auth {}
  return { Auth, authState: authMocks.authState, signOut: authMocks.signOut };
});

describe('home list management', () => {
  let authSubject: Subject<{ uid: string } | null>;
  let listsSubject: BehaviorSubject<ListRecord[]>;
  let listService: {
    watchLists: ReturnType<typeof vi.fn>;
    createList: ReturnType<typeof vi.fn>;
    deleteList: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authSubject = new Subject<{ uid: string } | null>();
    listsSubject = new BehaviorSubject<ListRecord[]>([]);
    listService = {
      watchLists: vi.fn(() => listsSubject.asObservable()),
      createList: vi.fn().mockResolvedValue(undefined),
      deleteList: vi.fn().mockResolvedValue(undefined),
    };
    authMocks.authState.mockReturnValue(authSubject.asObservable());

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: { currentUser: { uid: 'owner-uid' } } },
        { provide: ListService, useValue: listService },
      ],
    }).compileComponents();
  });

  function renderSignedInHome(): { fixture: ComponentFixture<HomeComponent>; component: HomeComponent } {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    authSubject.next({ uid: 'owner-uid' });
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  it('shows only list titles and provides an empty state and floating add action', () => {
    const { fixture } = renderSignedInHome();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('You have no lists yet');
    expect(fixture.nativeElement.querySelector('[data-testid="add-list-button"]')).toBeTruthy();

    listsSubject.next([
      { id: 'hidden-document-id', ownerId: 'owner-uid', title: 'Groceries', done: false },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Groceries');
    expect(fixture.nativeElement.textContent).not.toContain('hidden-document-id');
    expect(fixture.nativeElement.textContent).not.toContain('Done');
  });

  it('creates a trimmed title for the authenticated owner and retains the form on failure', async () => {
    const { fixture, component } = renderSignedInHome();
    component.openCreateForm();
    component.listTitleControl.setValue('  Groceries  ');
    await component.createList();
    fixture.detectChanges();

    expect(listService.createList).toHaveBeenCalledWith('owner-uid', 'Groceries');
    expect(component.createFormOpen()).toBe(false);

    listService.createList.mockRejectedValueOnce(new Error('offline'));
    component.openCreateForm();
    component.listTitleControl.setValue('Pantry');
    await component.createList();
    fixture.detectChanges();

    expect(component.createFormOpen()).toBe(true);
    expect(component.listTitleControl.value).toBe('Pantry');
    expect(fixture.nativeElement.textContent).toContain('Your title is still here');
  });

  it('submits the list form without navigating and creates the list', async () => {
    const { fixture, component } = renderSignedInHome();
    component.openCreateForm();
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('#new-list-title');
    input.value = '  Groceries  ';
    input.dispatchEvent(new Event('input'));
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    const submit = new Event('submit', { bubbles: true, cancelable: true });
    form.dispatchEvent(submit);
    await fixture.whenStable();

    expect(submit.defaultPrevented).toBe(true);
    expect(listService.createList).toHaveBeenCalledOnce();
    expect(listService.createList).toHaveBeenCalledWith('owner-uid', 'Groceries');
  });

  it('rejects whitespace-only titles without calling Firestore', async () => {
    const { fixture, component } = renderSignedInHome();
    component.openCreateForm();
    component.listTitleControl.setValue('   ');
    await component.createList();
    fixture.detectChanges();

    expect(listService.createList).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('at least one non-space character');
  });

  it('requires selection and confirmation, and clears selection when deletion is cancelled', async () => {
    const { fixture, component } = renderSignedInHome();
    listsSubject.next([{ id: 'list-1', ownerId: 'owner-uid', title: 'Groceries', done: false }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Delete selected list');

    component.selectList('list-1');
    component.requestDelete();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Delete "Groceries"?');
    expect(listService.deleteList).not.toHaveBeenCalled();

    component.cancelDelete();
    fixture.detectChanges();
    expect(component.selectedListId()).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Confirm delete');
  });

  it('deletes only the selected list and keeps selection available after a failure', async () => {
    const { fixture, component } = renderSignedInHome();
    listsSubject.next([
      { id: 'list-1', ownerId: 'owner-uid', title: 'Groceries', done: false },
      { id: 'list-2', ownerId: 'owner-uid', title: 'Hardware', done: false },
    ]);
    component.selectList('list-1');
    component.requestDelete();
    await component.confirmDelete();
    fixture.detectChanges();

    expect(listService.deleteList).toHaveBeenCalledWith('list-1');
    expect(component.selectedListId()).toBeNull();

    listService.deleteList.mockRejectedValueOnce(new Error('offline'));
    component.selectList('list-2');
    component.requestDelete();
    await component.confirmDelete();
    fixture.detectChanges();

    expect(component.selectedListId()).toBe('list-2');
    expect(fixture.nativeElement.textContent).toContain('It is still available; please retry');
  });

  it('reports when a selected list disappears before deletion is confirmed', () => {
    const { fixture, component } = renderSignedInHome();
    listsSubject.next([{ id: 'list-1', ownerId: 'owner-uid', title: 'Groceries', done: false }]);
    component.selectList('list-1');
    component.requestDelete();

    listsSubject.next([]);
    fixture.detectChanges();

    expect(component.selectedListId()).toBeNull();
    expect(component.deleteConfirmationOpen()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('That list is no longer available');
  });

  it('shows a retryable load error instead of an empty-list success state', () => {
    const { fixture } = renderSignedInHome();
    listsSubject.error(new Error('offline'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('We could not load your lists');
    expect(fixture.nativeElement.textContent).not.toContain('You have no lists yet');
    expect(fixture.nativeElement.querySelector('[data-testid="add-list-button"]').disabled).toBe(true);
  });

  it('has no AXE violations in the list and create-form state', async () => {
    const { fixture, component } = renderSignedInHome();
    listsSubject.next([{ id: 'list-1', ownerId: 'owner-uid', title: 'Groceries', done: false }]);
    component.openCreateForm();
    fixture.detectChanges();

    const container = document.createElement('div');
    container.append(fixture.nativeElement);
    document.body.append(container);
    try {
      const results = await axe.run(container);
      expect(results.violations).toEqual([]);
    } finally {
      container.remove();
      fixture.destroy();
    }
  });

  it('has no AXE violations in the delete-confirmation state', async () => {
    const { fixture, component } = renderSignedInHome();
    listsSubject.next([{ id: 'list-1', ownerId: 'owner-uid', title: 'Groceries', done: false }]);
    component.selectList('list-1');
    component.requestDelete();
    fixture.detectChanges();

    const container = document.createElement('div');
    container.append(fixture.nativeElement);
    document.body.append(container);
    try {
      const results = await axe.run(container);
      expect(results.violations).toEqual([]);
    } finally {
      container.remove();
      fixture.destroy();
    }
  });
});
