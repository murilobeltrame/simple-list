export interface ListDocument {
  ownerId: string;
  title: string;
  done: boolean;
}

export interface ListRecord extends ListDocument {
  id: string;
}
