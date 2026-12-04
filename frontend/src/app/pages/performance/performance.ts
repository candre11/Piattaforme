import {
    Component, inject, OnInit, signal, computed
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { switchMap } from 'rxjs';

import {
    RunResult,
    RunningResult
} from '../../services/run-result';

import { Runner } from '../../services/runner';

@Component({
    selector: 'app-performance',
    imports: [RouterLink, FormsModule, DatePipe],
    templateUrl: './performance.html',
    styleUrl: './performance.css'
})
export class Performance implements OnInit {

    private resultService = inject(RunResult);
    private runnerService = inject(Runner);

    runnerId = 0;

    results = signal<RunningResult[]>([]);

    loading = signal(true);
    busy = signal(false);
    showForm = signal(false);

    errorMessage = signal('');
    successMessage = signal('');

    distance = 10;

    hours = 0;
    minutes = 55;
    seconds = 0;

    totalDistance = computed(() =>
        this.results().reduce(
            (total, result) => total + result.distance,
            0
        )
    );

    totalRuns = computed(() =>
        this.results().length
    );

    totalDuration = computed(() =>
        this.results().reduce(
            (total, result) => total + result.durationSeconds,
            0
        )
    );

    overallPace = computed(() =>
        this.totalDistance() > 0
            ? this.totalDuration() / this.totalDistance()
            : 0
    );

    ngOnInit(): void {

        this.loadData();
    }

    loadData(): void {

        this.loading.set(true);
        this.errorMessage.set('');

        this.runnerService.getMe().pipe(
            switchMap(runner => {

                this.runnerId = runner.id;

                return this.resultService
                    .getByRunner(runner.id);
            })
        ).subscribe({
            next: response => {

                this.results.set(
                    [...response].sort(
                        (a, b) =>
                            new Date(b.completedAt).getTime() -
                            new Date(a.completedAt).getTime()
                    )
                );

                this.loading.set(false);
            },
            error: () => {

                this.loading.set(false);

                this.errorMessage.set(
                    'Unable to load your running history.'
                );
            }
        });
    }

    getDurationSeconds(): number {

        return this.hours * 3600 +
            this.minutes * 60 +
            this.seconds;
    }

    getPreviewPace(): number {

        return this.distance > 0
            ? this.getDurationSeconds() / this.distance
            : 0;
    }

    addResult(): void {

        if (this.busy() || !this.runnerId) return;

        this.errorMessage.set('');
        this.successMessage.set('');

        const duration = this.getDurationSeconds();

        if (!Number.isFinite(this.distance) ||
            this.distance <= 0 ||
            !Number.isInteger(this.hours) ||
            !Number.isInteger(this.minutes) ||
            !Number.isInteger(this.seconds) ||
            this.hours < 0 ||
            this.minutes < 0 ||
            this.minutes > 59 ||
            this.seconds < 0 ||
            this.seconds > 59 ||
            duration <= 0) {

            this.errorMessage.set(
                'Please enter a valid distance and duration.'
            );

            return;
        }

        this.busy.set(true);

        this.resultService.create({

            runnerId: this.runnerId,
            distance: this.distance,
            durationSeconds: duration

        }).subscribe({
            next: () => {

                this.busy.set(false);
                this.showForm.set(false);

                this.successMessage.set(
                    'Your run has been recorded!'
                );

                this.loadData();
            },
            error: () => {

                this.busy.set(false);

                this.errorMessage.set(
                    'Unable to save your run.'
                );
            }
        });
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

    formatDuration(value: number): string {

        const hours = Math.floor(value / 3600);
        const minutes = Math.floor((value % 3600) / 60);
        const seconds = value % 60;

        return `${String(hours).padStart(2, '0')}:` +
            `${String(minutes).padStart(2, '0')}:` +
            `${String(seconds).padStart(2, '0')}`;
    }
}