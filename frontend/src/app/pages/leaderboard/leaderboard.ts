import {
    Component, inject, OnInit, signal, computed
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import {
    RunResult,
    RankingEntry,
    RankingType
} from '../../services/run-result';

import { Runner } from '../../services/runner';

@Component({
    selector: 'app-leaderboard',
    imports: [RouterLink],
    templateUrl: './leaderboard.html',
    styleUrl: './leaderboard.css'
})
export class Leaderboard implements OnInit {

    private resultService = inject(RunResult);
    private runnerService = inject(Runner);

    runnerId = signal(0);

    ranking = signal<RankingEntry[]>([]);

    selectedType = signal<RankingType>('distance');

    loading = signal(true);
    errorMessage = signal('');

    podium = computed(() => {

        const entries = this.ranking();

        return [1, 0, 2]
            .filter(index => entries[index] !== undefined)
            .map(index => ({
                position: index + 1,
                runner: entries[index]
            }));
    });

    myPosition = computed(() => {

        const index = this.ranking().findIndex(
            runner => runner.runnerId === this.runnerId()
        );

        return index >= 0 ? index + 1 : null;
    });

    ngOnInit(): void {

        forkJoin({
            profile: this.runnerService.getMe(),
            ranking: this.resultService.getRanking('distance')
        }).subscribe({
            next: response => {

                this.runnerId.set(response.profile.id);
                this.ranking.set(response.ranking);
                this.loading.set(false);

            },
            error: () => {

                this.loading.set(false);
                this.errorMessage.set(
                    'Unable to load the leaderboard.'
                );
            }
        });
    }

    changeRanking(type: RankingType): void {

        if (this.loading()) return;

        this.selectedType.set(type);

        this.loadRanking();
    }

    loadRanking(): void {

        this.loading.set(true);
        this.errorMessage.set('');

        this.resultService
            .getRanking(this.selectedType())
            .subscribe({
                next: response => {

                    this.ranking.set(response);
                    this.loading.set(false);

                },
                error: () => {

                    this.loading.set(false);
                    this.errorMessage.set(
                        'Unable to load the leaderboard.'
                    );
                }
            });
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

    formatPace(value: number): string {

        if (!Number.isFinite(value) || value <= 0) {
            return '—';
        }

        const rounded = Math.round(value);

        const minutes = Math.floor(rounded / 60);
        const seconds = rounded % 60;

        return `${minutes}:${String(seconds).padStart(2, '0')}`;
    }

    formatValue(runner: RankingEntry): string {

        switch (this.selectedType()) {

            case 'distance':
                return `${runner.totalDistance.toFixed(1)} km`;

            case 'activity':
                return `${runner.totalRuns} runs`;

            case 'pace':
                return `${this.formatPace(runner.averagePace)} /km`;
        }
    }

    getRankingLabel(): string {

        switch (this.selectedType()) {

            case 'distance':
                return 'TOTAL DISTANCE';

            case 'activity':
                return 'COMPLETED RUNS';

            case 'pace':
                return 'AVERAGE PACE';
        }
    }
}