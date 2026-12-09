import { inject, Injectable } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, User } from '@angular/fire/auth';

@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private readonly auth = inject(Auth);

  register(email: string, password: string): Promise<User> {
    return createUserWithEmailAndPassword(this.auth, email, password).then(
      (credential) => credential.user,
    );
  }
}
