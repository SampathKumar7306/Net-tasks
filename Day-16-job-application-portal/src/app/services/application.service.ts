import { Injectable, signal } from '@angular/core';
import { Application, ApplicationPayload } from '../models/application.model';

/**
 * ApplicationService
 * Root-provided, in-memory store shared by the form, list and details components.
 * State lives for the whole browser session and survives route navigation.
 *
 * Passwords: password and confirmPassword are stripped before the application is stored.
 */
@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private readonly applications: Application[] = [];
  private nextId = 1;

  /** Read-only signal so components can react to additions/deletions if they want to. */
  readonly applicationsChanged = signal(0);

  /**
   * Stores a new application.
   * - Deep-clones the payload so later form edits cannot mutate stored data.
   * - Removes accountInformation.password and accountInformation.confirmPassword.
   * - Assigns a unique, auto-incrementing id.
   * - Returns the stored application.
   */
  addApplication(application: ApplicationPayload): Application {
    const safeAccount: Record<string, unknown> = { ...application.accountInformation };
    delete safeAccount['password'];
    delete safeAccount['confirmPassword'];

    const stored: Application = {
      id: this.nextId++,
      personalInformation: { ...application.personalInformation },
      educationalInformation: { ...application.educationalInformation },
      professionalInformation: { ...application.professionalInformation },
      accountInformation: safeAccount as unknown as Application['accountInformation'],
      skills: application.skills.map((skill) => ({ ...skill })),
      projects: application.projects.map((project) => ({ ...project })),
    };

    this.applications.push(stored);
    this.applicationsChanged.update((count) => count + 1);
    return stored;
  }

  /** Returns a shallow copy of all stored applications (newest first is NOT applied here). */
  getAllApplications(): Application[] {
    return [...this.applications];
  }

  /** Returns the application with the given id, or undefined when it does not exist. */
  getApplicationById(id: number): Application | undefined {
    return this.applications.find((application) => application.id === id);
  }

  /** Deletes the application with the given id. Returns true when something was removed. */
  deleteApplication(id: number): boolean {
    const index = this.applications.findIndex((application) => application.id === id);
    if (index === -1) {
      return false;
    }
    this.applications.splice(index, 1);
    this.applicationsChanged.update((count) => count + 1);
    return true;
  }
}
