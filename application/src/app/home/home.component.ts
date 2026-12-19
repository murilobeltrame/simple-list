import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth, authState, signOut } from '@angular/fire/auth';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import type { ListRecord } from '../lists/list.model';
import { ListService } from '../lists/list.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatToolbarModule, ReactiveFormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly auth = inject(Auth);
  private readonly destroyRef = inject(DestroyRef);
  private readonly listService = inject(ListService);
  private readonly router = inject(Router);
  private navigationPending = false;
  private listsSubscription?: Subscription;
  private userId: string | null = null;
  readonly initialized = signal(false);
  readonly signedIn = signal(false);
  readonly logoutPending = signal(false);
  readonly logoutError = signal(false);
  readonly navigationError = signal(false);
  readonly lists = signal<ListRecord[]>([]);
  readonly listsLoading = signal(true);
  readonly listsError = signal(false);
  readonly selectedListId = signal<string | null>(null);
  readonly selectedList = computed(
    () => this.lists().find((list) => list.id === this.selectedListId()) ?? null,
  );
  readonly createFormOpen = signal(false);
  readonly createPending = signal(false);
  readonly createError = signal(false);
  readonly deleteConfirmationOpen = signal(false);
  readonly deletePending = signal(false);
  readonly deleteError = signal(false);
  readonly listNoLongerAvailable = signal(false);
  readonly listTitleControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/\S/)],
  });
  readonly listForm = new FormGroup({ title: this.listTitleControl });

  constructor() {
    this.destroyRef.onDestroy(() => this.listsSubscription?.unsubscribe());
    authState(this.auth)
      .pipe(takeUntilDestroyed())
      .subscribe((user) => {
        this.initialized.set(true);
        this.signedIn.set(user !== null);
        this.listsSubscription?.unsubscribe();
        this.lists.set([]);
        this.selectedListId.set(null);
        this.deleteConfirmationOpen.set(false);
        this.createFormOpen.set(false);
        this.createPending.set(false);
        this.createError.set(false);
        this.deletePending.set(false);
        this.deleteError.set(false);
        this.listNoLongerAvailable.set(false);
        this.listTitleControl.reset('');
        this.userId = user?.uid ?? null;
        if (user === null) {
          this.listsLoading.set(false);
          this.logoutPending.set(false);
          void this.navigateToLogin();
          return;
        }
        this.subscribeToLists(user.uid);
      });
  }

  retryListLoading(): void {
    if (this.userId !== null) {
      this.subscribeToLists(this.userId);
    }
  }

  openCreateForm(): void {
    this.selectedListId.set(null);
    this.deleteConfirmationOpen.set(false);
    this.listNoLongerAvailable.set(false);
    this.createError.set(false);
    this.listTitleControl.reset('');
    this.createFormOpen.set(true);
  }

  cancelCreate(): void {
    this.createFormOpen.set(false);
    this.createError.set(false);
    this.listTitleControl.reset('');
  }

  selectList(listId: string): void {
    this.selectedListId.set(this.selectedListId() === listId ? null : listId);
    this.deleteConfirmationOpen.set(false);
    this.deleteError.set(false);
    this.listNoLongerAvailable.set(false);
  }

  requestDelete(): void {
    if (this.selectedList() !== null) {
      this.deleteError.set(false);
      this.deleteConfirmationOpen.set(true);
    }
  }

  cancelDelete(): void {
    this.deleteConfirmationOpen.set(false);
    this.selectedListId.set(null);
    this.deleteError.set(false);
  }

  async createList(): Promise<void> {
    if (this.createPending()) {
      return;
    }

    this.listTitleControl.markAsTouched();
    const title = this.listTitleControl.value.trim();
    if (title.length === 0) {
      return;
    }
    const userId = this.userId;
    if (userId === null) {
      this.createError.set(true);
      return;
    }

    this.createPending.set(true);
    this.createError.set(false);
    try {
      await this.listService.createList(userId, title);
      if (this.userId === userId) {
        this.listTitleControl.reset('');
        this.createFormOpen.set(false);
      }
    } catch {
      if (this.userId === userId) {
        this.createError.set(true);
      }
    } finally {
      if (this.userId === userId) {
        this.createPending.set(false);
      }
    }
  }

  async confirmDelete(): Promise<void> {
    const list = this.selectedList();
    const userId = this.userId;
    if (list === null || userId === null || this.deletePending()) {
      return;
    }

    this.deletePending.set(true);
    this.deleteError.set(false);
    try {
      await this.listService.deleteList(list.id);
      if (this.userId === userId) {
        this.deleteConfirmationOpen.set(false);
        this.selectedListId.set(null);
      }
    } catch {
      if (this.userId === userId) {
        this.deleteError.set(true);
      }
    } finally {
      if (this.userId === userId) {
        this.deletePending.set(false);
      }
    }
  }

  async logout(): Promise<void> {
    if (this.logoutPending() || !this.signedIn()) {
      return;
    }

    if (this.auth.currentUser === null) {
      this.initialized.set(true);
      this.signedIn.set(false);
      await this.navigateToLogin();
      return;
    }

    this.logoutPending.set(true);
    this.logoutError.set(false);
    try {
      await signOut(this.auth);
      this.signedIn.set(false);
      await this.navigateToLogin();
    } catch {
      if (this.auth.currentUser === null) {
        this.signedIn.set(false);
        await this.navigateToLogin();
      } else {
        this.logoutError.set(true);
      }
    } finally {
      this.logoutPending.set(false);
    }
  }

  async retryNavigation(): Promise<void> {
    await this.navigateToLogin();
  }

  private async navigateToLogin(): Promise<void> {
    if (this.navigationPending || this.router.url === '/login') {
      return;
    }

    this.navigationPending = true;
    this.navigationError.set(false);
    try {
      const reachedLogin = await this.router.navigateByUrl('/login', { replaceUrl: true });
      if (!reachedLogin) {
        this.navigationError.set(true);
      }
    } catch {
      this.navigationError.set(true);
    } finally {
      this.navigationPending = false;
    }
  }

  private subscribeToLists(userId: string): void {
    this.listsSubscription?.unsubscribe();
    this.listsLoading.set(true);
    this.listsError.set(false);
    this.lists.set([]);
    try {
      this.listsSubscription = this.listService.watchLists(userId).subscribe({
        next: (lists) => {
          const selectedId = this.selectedListId();
          if (selectedId !== null && !lists.some((list) => list.id === selectedId)) {
            this.selectedListId.set(null);
            this.deleteConfirmationOpen.set(false);
            this.listNoLongerAvailable.set(!this.deletePending());
          }
          this.lists.set(lists);
          this.listsLoading.set(false);
          this.listsError.set(false);
        },
        error: () => {
          this.lists.set([]);
          this.listsLoading.set(false);
          this.listsError.set(true);
        },
      });
    } catch {
      this.lists.set([]);
      this.listsLoading.set(false);
      this.listsError.set(true);
    }
  }
}
