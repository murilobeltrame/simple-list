import { inject, Injectable } from '@angular/core';
import { getApp } from '@angular/fire/app';
import { getCrashlytics, recordError } from '@firebase/crashlytics';

export type FailureCategory = 'validation' | 'authentication' | 'connectivity' | 'unexpected';

@Injectable({ providedIn: 'root' })
export class RegistrationDiagnosticsService {
  private readonly canReport = typeof window !== 'undefined';

  report(category: FailureCategory): boolean {
    if (!this.canReport) {
      return false;
    }

    try {
      const crashlytics = getCrashlytics(getApp());
      recordError(crashlytics, new Error(`registration_${category}`));
      return true;
    } catch {
      console.error('registration diagnostics reporting failed');
      return false;
    }
  }
}
