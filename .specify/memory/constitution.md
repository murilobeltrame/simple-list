<!--
Sync Impact Report
- Version change: unversioned scaffold -> 1.0.0
- Modified principles: none; all principles replaced unresolved placeholders
- Added sections: Technical Constraints; Development Workflow
- Removed sections: none
- Deferred TODOs: RATIFICATION_DATE - original adoption date is unknown
-->

# simple-list Constitution

## Core Principles

### I. Angular and TypeScript Engineering

The application MUST use Angular standalone components, strict TypeScript, signals for local
and derived state, and `inject()` for dependency injection. Services MUST have a single
responsibility and remain independent from presentation details unless a small, explicit
boundary is required.

Rationale: These conventions keep the application maintainable and make component behavior,
dependencies, and state transitions predictable.

### II. Firebase Security and Data Integrity

Firestore access MUST be constrained by Firebase Authentication and reviewed security rules.
Client code MUST treat server data as untrusted, validate inputs at boundaries, and avoid
privileged operations that belong in Firebase Functions. Stored data and rules MUST preserve
the least-privilege access required by the shopping-list workflow.

Rationale: Cloud data is shared application state, so authorization and validation are primary
correctness requirements rather than optional hardening.

### III. Test-First Quality Gates (NON-NEGOTIABLE)

Behavior changes MUST add or update focused tests before implementation is complete. Every
change MUST pass the relevant unit or integration tests and the application build before it
is merged. Production behavior that can regress across routes or Firebase integrations MUST
receive integration coverage.

Rationale: Small testable increments expose defects early and protect the simple product from
costly cross-layer regressions.

### IV. Accessible, Responsive User Experience

User-facing work MUST pass automated AXE checks and meet WCAG AA requirements, including
keyboard operation, focus management, labels, contrast, and accessible status feedback.
Components MUST remain usable at narrow and wide viewport sizes and MUST use semantic native
controls and Angular accessibility patterns.

Rationale: A simple shopping list must be dependable for every user and must remain usable
across devices and assistive technologies.

### V. Simplicity and Change Discipline

Each change MUST solve a demonstrated need without introducing speculative abstractions,
dependencies, or configuration. Reuse existing Angular, Material, and Firebase patterns before
adding a new shared mechanism. Complexity MUST be explicitly justified and removed when its
need disappears.

Rationale: The project is intentionally simple; bounded scope, low dependency cost, and clear
ownership keep delivery fast and understandable.

## Technical Constraints

The web application MUST remain an Angular application using TypeScript, Angular Material,
Angular CDK, RxJS, and Firebase Web SDK conventions. Firebase Hosting/App Hosting, Firestore,
Authentication, and Functions MUST retain least-privilege boundaries. Source MUST avoid `any`;
use `unknown` for uncertain values and narrow it before use. Static application images SHOULD
use `NgOptimizedImage`, except inline base64 images.

## Development Workflow

All implementation work MUST begin by identifying the affected behavior and acceptance criteria.
Changes MUST include focused tests, run the relevant test and build commands, and review
Firestore rules or Functions code whenever cloud boundaries change. Pull requests MUST document
the user-visible behavior and verify that the Core Principles remain satisfied.

## Governance

This constitution supersedes informal conventions for repository work. Amendments require a
documented proposal, repository approval, and an updated version and amendment date. A MAJOR
version is required for backward-incompatible governance or principle removals or redefinitions;
a MINOR version is required for new or materially expanded principles or sections; and a PATCH
version is required for clarifications or non-semantic refinements.

Every specification and implementation review MUST verify compliance with the Core Principles,
Technical Constraints, and Development Workflow. Violations require a documented exception,
the shortest practical migration, and approval before merge.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): Record the original adoption date
| **Last Amended**: 2026-12-07
