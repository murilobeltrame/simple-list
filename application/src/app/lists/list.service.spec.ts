import { TestBed } from '@angular/core/testing';
import { Firestore } from '@angular/fire/firestore';
import { firstValueFrom, of } from 'rxjs';

import { ListService } from './list.service';

const firestoreMocks = vi.hoisted(() => ({
  addDoc: vi.fn(),
  collection: vi.fn(),
  collectionData: vi.fn(),
  deleteDoc: vi.fn(),
  doc: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
}));

vi.mock('@angular/fire/firestore', () => {
  class Firestore {}
  return {
    Firestore,
    addDoc: firestoreMocks.addDoc,
    collection: firestoreMocks.collection,
    collectionData: firestoreMocks.collectionData,
    deleteDoc: firestoreMocks.deleteDoc,
    doc: firestoreMocks.doc,
    query: firestoreMocks.query,
    where: firestoreMocks.where,
  };
});

describe('ListService', () => {
  const firestore = { name: 'test-firestore' };
  const listsCollection = { name: 'owner-lists' };
  const ownerQuery = { name: 'owner-query' };
  const ownerConstraint = { name: 'owner-constraint' };
  const listDocument = { name: 'owner-list' };
  let service: ListService;

  beforeEach(() => {
    vi.clearAllMocks();
    firestoreMocks.collection.mockReturnValue(listsCollection);
    firestoreMocks.where.mockReturnValue(ownerConstraint);
    firestoreMocks.query.mockReturnValue(ownerQuery);
    firestoreMocks.collectionData.mockReturnValue(of([]));
    firestoreMocks.doc.mockReturnValue(listDocument);
    firestoreMocks.addDoc.mockResolvedValue({ id: 'generated-document-id' });
    firestoreMocks.deleteDoc.mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [ListService, { provide: Firestore, useValue: firestore }],
    });
    service = TestBed.inject(ListService);
  });

  it('queries the root lists collection for the authenticated owner and maps document IDs internally', () => {
    service.watchLists('owner-uid');

    expect(firestoreMocks.collection).toHaveBeenCalledWith(firestore, 'lists');
    expect(firestoreMocks.where).toHaveBeenCalledWith('ownerId', '==', 'owner-uid');
    expect(firestoreMocks.query).toHaveBeenCalledWith(listsCollection, ownerConstraint);
    expect(firestoreMocks.collectionData).toHaveBeenCalledWith(ownerQuery, {
      idField: 'id',
    });
  });

  it('maps document IDs into internal records without changing the stored fields', async () => {
    firestoreMocks.collectionData.mockReturnValueOnce(
      of([{ id: 'hidden-id', ownerId: 'owner-uid', title: 'Groceries', done: false }]),
    );

    await expect(firstValueFrom(service.watchLists('owner-uid'))).resolves.toEqual([
      { id: 'hidden-id', ownerId: 'owner-uid', title: 'Groceries', done: false },
    ]);
  });

  it('surfaces malformed Firestore records instead of treating them as valid lists', async () => {
    firestoreMocks.collectionData.mockReturnValueOnce(
      of([{ id: 'hidden-id', ownerId: 'owner-uid', title: 'Groceries', done: 'false' }]),
    );

    await expect(firstValueFrom(service.watchLists('owner-uid'))).rejects.toThrow(
      'Firestore returned an invalid list document',
    );
  });

  it('rejects records whose owner does not match the requested account', async () => {
    firestoreMocks.collectionData.mockReturnValueOnce(
      of([{ id: 'hidden-id', ownerId: 'other-uid', title: 'Groceries', done: false }]),
    );

    await expect(firstValueFrom(service.watchLists('owner-uid'))).rejects.toThrow(
      'Firestore returned an invalid list document',
    );
  });

  it('creates a list without storing a client-visible ID and initializes it as not done', async () => {
    await service.createList('owner-uid', 'Groceries');

    expect(firestoreMocks.collection).toHaveBeenCalledWith(firestore, 'lists');
    expect(firestoreMocks.addDoc).toHaveBeenCalledWith(listsCollection, {
      ownerId: 'owner-uid',
      title: 'Groceries',
      done: false,
    });
  });

  it('deletes only the addressed document in the root lists collection', async () => {
    await service.deleteList('document-id');

    expect(firestoreMocks.doc).toHaveBeenCalledWith(
      firestore,
      'lists',
      'document-id',
    );
    expect(firestoreMocks.deleteDoc).toHaveBeenCalledWith(listDocument);
  });

  it('propagates Firestore write failures to the caller', async () => {
    const failure = new Error('write failed');
    firestoreMocks.addDoc.mockRejectedValueOnce(failure);

    await expect(service.createList('owner-uid', 'Groceries')).rejects.toBe(failure);
  });
});
