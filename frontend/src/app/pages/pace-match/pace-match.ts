import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';

import {
    PaceMatch as PaceMatchService,
    MatchResult
} from '../../services/pace-match';

import { Runner } from '../../services/runner';

@Component({
    selector: 'app-pace-match',
    imports: [RouterLink],
    templateUrl: './pace-match.html',
    styleUrl: './pace-match.css'
})
export class PaceMatch implements OnInit {

    private paceMatchService = inject(PaceMatchService);
    private runnerService = inject(Runner);

    matches = signal<MatchResult[]>([]);
    loading = signal(true);
    errorMessage = signal('');

    ngOnInit(): void {

        this.loadMatches();
    }

    loadMatches(): void {

        this.loading.set(true);
        this.errorMessage.set('');

        this.runnerService.getMe().pipe(
            switchMap(runner =>
                this.paceMatchService.getMatches(runner.id)
            )
        ).subscribe({
            next: response => {

                this.matches.set(
                    [...response].sort((a, b) => b.score - a.score)
                );

                this.loading.set(false);
            },
            error: () => {

                this.loading.set(false);

                this.errorMessage.set(
                    'Unable to load your matches.'
                );
            }
        });
    }

    formatPace(seconds: number): string {

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
    }

    getInitials(name: string): string {

        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase();
    }

    getMatchLabel(score: number): string {

        if (score >= 90) {
            return 'EXCELLENT MATCH';
        }

        if (score >= 75) {
            return 'GREAT MATCH';
        }

        return 'GOOD MATCH';
    }
}