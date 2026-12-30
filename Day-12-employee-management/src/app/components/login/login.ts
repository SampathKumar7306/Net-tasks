import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  submitted = false;
  errorMessage = '';

  onLogin(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Please enter both email and password.';
      return;
    }

    const user = this.auth.login(this.email, this.password);

    if (!user) {
      this.errorMessage = 'Invalid email or password. Please check your credentials and try again.';
      return;
    }

    this.password = '';
    this.goToDashboard();
  }

  /** Navigates to the dashboard that belongs to the logged-in role. */
  goToDashboard(): void {
    this.router.navigateByUrl(this.auth.getHomeRoute());
  }

  /** Convenience helper for trying the demo accounts. */
  fillCredentials(role: 'ADMIN' | 'EMPLOYEE'): void {
    if (role === 'ADMIN') {
      this.email = 'admin@gmail.com';
      this.password = 'Admin@123';
    } else {
      this.email = 'employee@gmail.com';
      this.password = 'Employee@123';
    }
    this.errorMessage = '';
    this.submitted = false;
  }

  logout(): void {
    this.auth.logout();
    this.email = '';
    this.password = '';
    this.errorMessage = '';
    this.submitted = false;
  }
}
