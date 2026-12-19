import { Injectable, inject } from '@angular/core';
import {
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  doc,
  Firestore,
  query,
  where,
} from '@angular/fire/firestore';
import type { CollectionReference, DocumentData } from 'firebase/firestore';
import { map, Observable } from 'rxjs';

import type { ListDocument, ListRecord } from './list.model';

@Injectable({ providedIn: 'root' })
export class ListService {
  private readonly firestore = inject(Firestore);

  watchLists(userId: string): Observable<ListRecord[]> {
    const ownerLists = query(this.listCollection(), where('ownerId', '==', userId));
    return collectionData(ownerLists, { idField: 'id' }).pipe(
      map((documents) =>
        documents.map((document) => {
          const id: unknown = document['id'];
          const ownerId: unknown = document['ownerId'];
          const title: unknown = document['title'];
          const done: unknown = document['done'];
          if (
            typeof id !== 'string'
            || typeof ownerId !== 'string'
            || ownerId !== userId
            || typeof title !== 'string'
            || typeof done !== 'boolean'
          ) {
            throw new Error('Firestore returned an invalid list document');
          }
          return { id, ownerId, title, done };
        }),
      ),
    );
  }

  async createList(userId: string, title: string): Promise<void> {
    const newList: ListDocument = { ownerId: userId, title, done: false };
    await addDoc(this.listCollection(), newList);
  }

  deleteList(listId: string): Promise<void> {
    return deleteDoc(doc(this.firestore, 'lists', listId));
  }

  private listCollection(): CollectionReference<DocumentData> {
    return collection(this.firestore, 'lists');
  }
}
