import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { Auth } from '../../services/auth';
import { Runner, RunnerProfile } from '../../services/runner';

@Component({
  imports: [RouterLink],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit{
  private auth = inject(Auth);
    private runnerService = inject(Runner);
    private router = inject(Router);

    runner = signal<RunnerProfile | null>(null);
    loading = signal(true);
    errorMessage = signal('');

    ngOnInit(): void {

        this.runnerService.getMe().subscribe({
            next: response => {
                this.runner.set(response);
                this.loading.set(false);
            },
            error: (error) => {
              console.error('Profile error:', error);

              this.loading.set(false);

              this.errorMessage.set(
              'Unable to load your profile. HTTP status: '
              + error.status
    );
}
        });
    }

    formatPace(seconds: number): string {

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
    }

    logout(): void {

        this.auth.logout();
        this.router.navigate(['/login']);
    }
}
