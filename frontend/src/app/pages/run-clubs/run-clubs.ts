import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin, switchMap } from 'rxjs';

import {
    RunClub,
    Club,
    Membership
} from '../../services/run-club';

import { Runner } from '../../services/runner';

@Component({
    selector: 'app-run-clubs',
    imports: [RouterLink, FormsModule],
    templateUrl: './run-clubs.html',
    styleUrl: './run-clubs.css'
})
export class RunClubs implements OnInit {

    private clubService = inject(RunClub);
    private runnerService = inject(Runner);

    runnerId = 0;

    clubs = signal<Club[]>([]);
    memberships = signal<Membership[]>([]);
    members = signal<Membership[]>([]);

    selectedClub = signal<Club | null>(null);

    loading = signal(true);
    busy = signal(false);
    membersLoading = signal(false);
    membersError = signal('');
    showCreateForm = signal(false);
    onlyMyClubs = signal(false);

    errorMessage = signal('');
    successMessage = signal('');

    searchCity = '';

    clubName = '';
    clubCity = '';
    clubDescription = '';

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
                    clubs: this.clubService.getAll(),
                    memberships: this.clubService
                        .getMyMemberships(runner.id)
                });
            })
        ).subscribe({
            next: response => {

                this.clubs.set(response.clubs);
                this.memberships.set(response.memberships);

                this.loading.set(false);
            },
            error: () => {

                this.loading.set(false);
                this.errorMessage.set('Unable to load run clubs.');
            }
        });
    }

    search(): void {

        if (this.busy()) return;

        this.loading.set(true);
        this.errorMessage.set('');
        this.selectedClub.set(null);

        const city = this.searchCity.trim();

        const request = city
            ? this.clubService.getByCity(city)
            : this.clubService.getAll();

        request.subscribe({
            next: response => {

                this.clubs.set(response);
                this.loading.set(false);
            },
            error: () => {

                this.loading.set(false);
                this.errorMessage.set('Search failed.');
            }
        });
    }

    isMember(clubId: number): boolean {

        return this.memberships().some(
            membership => membership.club.id === clubId
        );
    }

    visibleClubs(): Club[] {

        if (!this.onlyMyClubs()) {
            return this.clubs();
        }

        return this.memberships().map(
            membership => membership.club
        );
    }

    createClub(): void {

        if (this.busy() || !this.runnerId) return;

        if (!this.clubName.trim() || !this.clubCity.trim()) {

            this.errorMessage.set('Name and city are required.');
            return;
        }

        this.busy.set(true);
        this.errorMessage.set('');
        this.successMessage.set('');

        this.clubService.create(this.runnerId, {

            name: this.clubName.trim(),
            city: this.clubCity.trim(),
            description: this.clubDescription.trim()

        }).subscribe({
            next: () => {

                this.clubName = '';
                this.clubCity = '';
                this.clubDescription = '';

                this.showCreateForm.set(false);
                this.onlyMyClubs.set(false);
                this.searchCity = '';

                this.busy.set(false);

                this.successMessage.set(
                    'Your run club has been created!'
                );

                this.loadData();
            },
            error: () => {

                this.busy.set(false);
                this.errorMessage.set('Unable to create club.');
            }
        });
    }

    joinClub(club: Club): void {

        if (this.busy()) return;

        this.busy.set(true);
        this.errorMessage.set('');
        this.successMessage.set('');

        this.clubService.join(
            this.runnerId,
            club.id
        ).subscribe({
            next: () => {

                this.successMessage.set(
                    `You joined ${club.name}!`
                );

                this.refreshMemberships();
            },
            error: error => {

                this.busy.set(false);

                this.errorMessage.set(
                    error.status === 409
                        ? 'You are already a member.'
                        : 'Unable to join this club.'
                );
            }
        });
    }

    leaveClub(club: Club): void {

        if (this.busy()) return;

        if (!confirm(`Leave ${club.name}?`)) return;

        this.busy.set(true);
        this.errorMessage.set('');
        this.successMessage.set('');

        this.clubService.leave(
            this.runnerId,
            club.id
        ).subscribe({
            next: () => {

                this.successMessage.set(
                    `You left ${club.name}.`
                );

                this.refreshMemberships();
            },
            error: () => {

                this.busy.set(false);
                this.errorMessage.set('Unable to leave this club.');
            }
        });
    }

    refreshMemberships(): void {

        this.clubService
            .getMyMemberships(this.runnerId)
            .subscribe({
                next: response => {

                    this.memberships.set(response);
                    this.busy.set(false);

                    const club = this.selectedClub();

                    if (club) {
                        this.viewMembers(club);
                    }
                },
                error: () => {

                    this.busy.set(false);

                    this.errorMessage.set(
                        'Unable to refresh your memberships.'
                    );
                }
            });
    }

    viewMembers(club: Club): void {

        this.selectedClub.set(club);
        this.members.set([]);
        this.membersError.set('');
        this.membersLoading.set(true);

        this.clubService.getMembers(club.id).subscribe({
            next: response => {

                if (this.selectedClub()?.id !== club.id) return;

                this.members.set(response);
                this.membersLoading.set(false);
            },
            error: () => {

                if (this.selectedClub()?.id !== club.id) return;

                this.membersLoading.set(false);
                this.membersError.set('Unable to load members.');
            }
        });
    }
}