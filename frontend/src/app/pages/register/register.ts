import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Auth, RegisterRequest } from '../../services/auth';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
   private auth = inject(Auth);
    private router = inject(Router);

    name = '';
    email = '';
    password = '';
    confirmPassword = '';
    city = '';
    averagePace = 330;
    preferredDistance = 10;
    level = 'BEGINNER';

    errorMessage = '';
    loading = false;

    register(): void {

        if (this.loading) {
            return;
        }

        this.errorMessage = '';

        if (this.password !== this.confirmPassword) {
            this.errorMessage = 'Passwords do not match.';
            return;
        }

        const request: RegisterRequest = {
            name: this.name,
            email: this.email,
            password: this.password,
            city: this.city,
            averagePace: this.averagePace,
            preferredDistance: this.preferredDistance,
            level: this.level
        };

        this.loading = true;

        this.auth.register(request).subscribe({
            next: () => {
                this.loading = false;
                this.router.navigate(['/dashboard']);
            },
            error: (error) => {
                this.loading = false;

                if (error.status === 409) {
                    this.errorMessage =
                        'This email is already registered.';
                } else if (error.status === 400) {
                    this.errorMessage =
                        'Please check the information entered.';
                } else {
                    this.errorMessage =
                        'Registration failed. Please try again.';
                }
            }
        });
    }
}

