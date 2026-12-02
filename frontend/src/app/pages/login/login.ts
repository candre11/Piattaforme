import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Auth } from '../../services/auth';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})

export class Login {
  private auth = inject(Auth);
    private router = inject(Router);

    email = '';
    password = '';
    errorMessage = '';
    loading = false;

    login(): void {

        if (this.loading) {
            return;
        }

        this.errorMessage = '';
        this.loading = true;

        this.auth.login(this.email, this.password)
            .subscribe({
                next: () => {
                    this.loading = false;
                    this.router.navigate(['/dashboard']);
                },
                error: (error) => {
                    this.loading = false;

                    this.errorMessage = error.status === 401
                        ? 'Invalid email or password.'
                        : 'Unable to log in. Please try again.';
                }
            });
    }
}
