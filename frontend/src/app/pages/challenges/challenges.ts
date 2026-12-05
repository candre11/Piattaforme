import {
    Component, inject, OnInit, signal
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';

import {
    forkJoin, switchMap, of, map, catchError
} from 'rxjs';

import {
    Challenge,
    RunningChallenge,
    ChallengeParticipation,
    ChallengeProgress
} from '../../services/challenge';

import { RunClub, Club } from '../../services/run-club';
import { Runner } from '../../services/runner';

@Component({
    selector: 'app-challenges',
    imports: [RouterLink, FormsModule, DatePipe],
    templateUrl: './challenges.html',
    styleUrl: './challenges.css'
})
export class Challenges implements OnInit {

    private challengeService = inject(Challenge);
    private clubService = inject(RunClub);
    private runnerService = inject(Runner);

    runnerId = 0;

    challenges = signal<RunningChallenge[]>([]);
    ownedClubs = signal<Club[]>([]);
    participations = signal<ChallengeParticipation[]>([]);

    progress = signal<Record<number, ChallengeProgress>>({});

    leaderboard = signal<ChallengeProgress[]>([]);
    selectedChallenge = signal<RunningChallenge | null>(null);

    loading = signal(true);
    busy = signal(false);
    leaderboardLoading = signal(false);

    errorMessage = signal('');
    successMessage = signal('');
    leaderboardError = signal('');
    progressError = signal('');

    showCreateForm = signal(false);

    filter = signal<'active' | 'all' | 'mine'>('active');

    selectedClubId = 0;
    challengeName = '';
    challengeDescription = '';
    startDate = '';
    endDate = '';
    targetDistance = 50;

    ngOnInit(): void {

        this.loadData();
    }

    loadData(): void {

        this.loading.set(true);
        this.errorMessage.set('');

        this.runnerService.getMe().pipe(
            switchMap(runner => {

                this.runnerId = runner.id;

                return forkJoin({
                    challenges: this.challengeService.getAll(),
                    clubs: this.clubService.getAll(),
                    participations: this.challengeService
                        .getMyParticipations(runner.id)
                });
            })
        ).subscribe({
            next: response => {

                this.challenges.set(response.challenges);

                this.ownedClubs.set(
                    response.clubs.filter(
                        club => club.owner.id === this.runnerId
                    )
                );

                this.participations.set(response.participations);

                if (!this.ownedClubs().some(
                    club => club.id === this.selectedClubId
                )) {

                    this.selectedClubId =
                        this.ownedClubs()[0]?.id ?? 0;
                }

                this.loadProgress();
                this.loading.set(false);

            },
            error: () => {

                this.loading.set(false);

                this.errorMessage.set(
                    'Unable to load challenges.'
                );
            }
        });
    }

    visibleChallenges(): RunningChallenge[] {

        if (this.filter() === 'mine') {

            return this.challenges().filter(
                challenge => this.isJoined(challenge.id)
            );
        }

        if (this.filter() === 'active') {

            return this.challenges().filter(
                challenge => this.isActive(challenge)
            );
        }

        return this.challenges();
    }

    isActive(challenge: RunningChallenge): boolean {

        const now = Date.now();

        return new Date(challenge.startDate).getTime() <= now &&
            new Date(challenge.endDate).getTime() >= now;
    }

    getStatus(challenge: RunningChallenge): string {

        if (new Date(challenge.startDate).getTime() > Date.now()) {
            return 'UPCOMING';
        }

        if (new Date(challenge.endDate).getTime() < Date.now()) {
            return 'ENDED';
        }

        return 'ACTIVE';
    }

    isJoined(challengeId: number): boolean {

        return this.participations().some(
            participation =>
                participation.challenge.id === challengeId
        );
    }

    getProgress(challengeId: number): ChallengeProgress | undefined {

        return this.progress()[challengeId];
    }

    loadProgress(): void {

        this.progress.set({});
        this.progressError.set('');

        const requests = this.participations().map(
            participation =>
                this.challengeService.getProgress(
                    this.runnerId,
                    participation.challenge.id
                ).pipe(
                    map(progress => ({
                        id: participation.challenge.id,
                        progress
                    })),
                    catchError(() => of({
                        id: participation.challenge.id,
                        progress: null
                    }))
                )
        );

        const request = requests.length
            ? forkJoin(requests)
            : of([]);

        request.subscribe({
            next: response => {

                const progressMap:
                    Record<number, ChallengeProgress> = {};

                for (const item of response) {

                    if (item.progress !== null) {

                        progressMap[item.id] = item.progress;

                    } else {

                        this.progressError.set(
                            'Some progress data could not be loaded.'
                        );
                    }
                }

                this.progress.set(progressMap);
            },
            error: () => {

                this.progressError.set(
                    'Unable to load your progress.'
                );
            }
        });
    }

    createChallenge(): void {

        if (this.busy()) return;

        this.errorMessage.set('');
        this.successMessage.set('');

        const start = new Date(this.startDate).getTime();
        const end = new Date(this.endDate).getTime();

        if (!this.ownedClubs().some(
                club => club.id === this.selectedClubId
            ) ||
            !this.challengeName.trim() ||
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            end <= start ||
            end <= Date.now() ||
            !Number.isFinite(this.targetDistance) ||
            this.targetDistance <= 0) {

            this.errorMessage.set(
                'Please enter valid challenge information.'
            );

            return;
        }

        this.busy.set(true);

        this.challengeService.create(
            this.selectedClubId,
            {
                name: this.challengeName.trim(),
                description: this.challengeDescription.trim(),
                startDate: this.startDate,
                endDate: this.endDate,
                targetDistance: this.targetDistance
            }
        ).subscribe({
            next: () => {

                this.busy.set(false);
                this.showCreateForm.set(false);

                this.challengeName = '';
                this.challengeDescription = '';
                this.startDate = '';
                this.endDate = '';
                this.targetDistance = 50;

                this.filter.set('all');

                this.successMessage.set(
                    'Your challenge has been created!'
                );

                this.loadData();
            },
            error: error => {

                this.busy.set(false);

                this.errorMessage.set(
                    error.status === 403
                        ? 'Only club owners can create challenges.'
                        : 'Unable to create challenge.'
                );
            }
        });
    }

    joinChallenge(challenge: RunningChallenge): void {

        if (this.busy() ||
            !this.runnerId ||
            !this.isActive(challenge) ||
            this.isJoined(challenge.id)) return;

        this.busy.set(true);
        this.errorMessage.set('');
        this.successMessage.set('');

        this.challengeService.join(
            this.runnerId,
            challenge.id
        ).subscribe({
            next: () => {

                this.busy.set(false);

                this.successMessage.set(
                    `You joined ${challenge.name}!`
                );

                this.loadData();

                if (this.selectedChallenge()?.id === challenge.id) {
                    this.viewLeaderboard(challenge);
                }
            },
            error: error => {

                this.busy.set(false);

                this.errorMessage.set(
                    error.status === 409
                        ? 'You already joined this challenge.'
                        : 'Unable to join challenge.'
                );
            }
        });
    }

    viewLeaderboard(challenge: RunningChallenge): void {

        this.selectedChallenge.set(challenge);

        this.leaderboard.set([]);
        this.leaderboardLoading.set(true);
        this.leaderboardError.set('');

        this.challengeService
            .getLeaderboard(challenge.id)
            .subscribe({
                next: response => {

                    if (this.selectedChallenge()?.id !== challenge.id) {
                        return;
                    }

                    this.leaderboard.set(response);
                    this.leaderboardLoading.set(false);
                },
                error: () => {

                    if (this.selectedChallenge()?.id !== challenge.id) {
                        return;
                    }

                    this.leaderboardLoading.set(false);

                    this.leaderboardError.set(
                        'Unable to load challenge leaderboard.'
                    );
                }
            });
    }
}