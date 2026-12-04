import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';

import { forkJoin, switchMap, of, map } from 'rxjs';

import {
    RunEvent,
    RunningEvent,
    EventParticipation
} from '../../services/run-event';

import { RunClub, Club } from '../../services/run-club';
import { Runner } from '../../services/runner';

@Component({
    selector: 'app-events',
    imports: [RouterLink, FormsModule, DatePipe],
    templateUrl: './events.html',
    styleUrl: './events.css'
})
export class Events implements OnInit {

    private eventService = inject(RunEvent);
    private clubService = inject(RunClub);
    private runnerService = inject(Runner);

    runnerId = 0;

    events = signal<RunningEvent[]>([]);
    ownedClubs = signal<Club[]>([]);
    participations = signal<EventParticipation[]>([]);
    participants = signal<EventParticipation[]>([]);

    availablePlaces = signal<Record<number, number>>({});

    selectedEvent = signal<RunningEvent | null>(null);

    loading = signal(true);
    busy = signal(false);
    participantsLoading = signal(false);

    errorMessage = signal('');
    successMessage = signal('');
    participantsError = signal('');

    showCreateForm = signal(false);

    filter = signal<'upcoming' | 'all' | 'mine'>('upcoming');

    searchCity = '';

    selectedClubId = 0;
    eventName = '';
    eventDescription = '';
    eventDate = '';
    meetingPoint = '';
    distance = 10;
    targetPace = 330;
    maxParticipants = 20;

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
                    events: this.eventService.getAll(),
                    clubs: this.clubService.getAll(),
                    participations: this.eventService
                        .getMyParticipations(runner.id)
                });
            })
        ).subscribe({
            next: response => {

                this.events.set(response.events);

                this.ownedClubs.set(
                    response.clubs.filter(
                        club => club.owner.id === this.runnerId
                    )
                );

                this.participations.set(
                    response.participations
                );

                if (!this.selectedClubId && this.ownedClubs().length) {
                    this.selectedClubId = this.ownedClubs()[0].id;
                }

                this.loadAvailability();

                this.loading.set(false);
            },
            error: () => {

                this.loading.set(false);

                this.errorMessage.set(
                    'Unable to load running events.'
                );
            }
        });
    }

    visibleEvents(): RunningEvent[] {

        let result = this.filter() === 'mine'
            ? this.participations().map(p => p.event)
            : this.events();

        if (this.filter() === 'upcoming') {

            result = result.filter(
                event => this.isUpcoming(event)
            );
        }

        return [...result].sort(
            (a, b) =>
                new Date(a.eventDate).getTime() -
                new Date(b.eventDate).getTime()
        );
    }

    isUpcoming(event: RunningEvent): boolean {

        return new Date(event.eventDate).getTime() > Date.now();
    }

    isJoined(eventId: number): boolean {

        return this.participations().some(
            participation => participation.event.id === eventId
        );
    }

    getAvailable(eventId: number): number | undefined {

        return this.availablePlaces()[eventId];
    }

    loadAvailability(): void {

        const allEvents = [
            ...this.events(),
            ...this.participations().map(p => p.event)
        ];

        const ids = [...new Set(
            allEvents.map(event => event.id)
        )];

        const requests = ids.map(id =>
            this.eventService.getAvailable(id).pipe(
                map(available => ({ id, available }))
            )
        );

        const request = requests.length
            ? forkJoin(requests)
            : of([]);

        request.subscribe({
            next: results => {

                const places: Record<number, number> = {};

                for (const result of results) {

                    places[result.id] = result.available;
                }

                this.availablePlaces.set(places);
            },
            error: () => {

                this.availablePlaces.set({});

                this.errorMessage.set(
                    'Unable to load available places.'
                );
            }
        });
    }

    changeFilter(
        value: 'upcoming' | 'all' | 'mine'
    ): void {

        this.filter.set(value);
        this.selectedEvent.set(null);
    }

    search(): void {

        if (this.busy() || this.loading()) return;

        this.loading.set(true);
        this.errorMessage.set('');
        this.selectedEvent.set(null);

        const city = this.searchCity.trim();

        const request = city
            ? this.eventService.getByCity(city)
            : this.eventService.getAll();

        request.subscribe({
            next: response => {

                this.events.set(response);
                this.loading.set(false);
                this.loadAvailability();
            },
            error: () => {

                this.loading.set(false);

                this.errorMessage.set('Search failed.');
            }
        });
    }

    createEvent(): void {

        if (this.busy()) return;

        this.errorMessage.set('');
        this.successMessage.set('');

        if (!this.selectedClubId ||
            !this.eventName.trim() ||
            !this.meetingPoint.trim() ||
            !this.eventDate ||
            new Date(this.eventDate).getTime() <= Date.now() ||
            !Number.isFinite(this.distance) ||
            this.distance <= 0 ||
            !Number.isInteger(this.maxParticipants) ||
            this.maxParticipants <= 0) {

            this.errorMessage.set(
                'Please enter valid event information.'
            );

            return;
        }

        this.busy.set(true);

        this.eventService.create(this.selectedClubId, {

            name: this.eventName.trim(),
            description: this.eventDescription.trim(),
            eventDate: this.eventDate,
            meetingPoint: this.meetingPoint.trim(),
            distance: this.distance,
            targetPace: this.targetPace,
            maxParticipants: this.maxParticipants

        }).subscribe({
            next: () => {

                this.busy.set(false);
                this.showCreateForm.set(false);

                this.eventName = '';
                this.eventDescription = '';
                this.eventDate = '';
                this.meetingPoint = '';

                this.searchCity = '';
                this.filter.set('upcoming');

                this.successMessage.set(
                    'Your event has been created!'
                );

                this.loadData();
            },
            error: error => {

                this.busy.set(false);

                this.errorMessage.set(
                    error.status === 403
                        ? 'Only club owners can create events.'
                        : 'Unable to create event.'
                );
            }
        });
    }

    joinEvent(event: RunningEvent): void {

        if (this.busy() || !this.runnerId) return;

        this.busy.set(true);
        this.errorMessage.set('');
        this.successMessage.set('');

        this.eventService.join(
            this.runnerId,
            event.id
        ).subscribe({
            next: () => {

                this.successMessage.set(
                    `You joined ${event.name}!`
                );

                this.refreshParticipations();
            },
            error: error => {

                this.busy.set(false);

                this.errorMessage.set(
                    error.status === 409
                        ? 'The event is full or you already joined.'
                        : 'Unable to join event.'
                );

                this.loadAvailability();
            }
        });
    }

    leaveEvent(event: RunningEvent): void {

        if (this.busy()) return;

        if (!confirm(`Leave ${event.name}?`)) return;

        this.busy.set(true);
        this.errorMessage.set('');
        this.successMessage.set('');

        this.eventService.leave(
            this.runnerId,
            event.id
        ).subscribe({
            next: () => {

                this.successMessage.set(
                    `You left ${event.name}.`
                );

                this.refreshParticipations();
            },
            error: () => {

                this.busy.set(false);

                this.errorMessage.set(
                    'Unable to cancel participation.'
                );
            }
        });
    }

    refreshParticipations(): void {

        this.eventService
            .getMyParticipations(this.runnerId)
            .subscribe({
                next: response => {

                    this.participations.set(response);

                    this.busy.set(false);

                    this.loadAvailability();

                    const event = this.selectedEvent();

                    if (event) {
                        this.viewParticipants(event);
                    }
                },
                error: () => {

                    this.busy.set(false);

                    this.errorMessage.set(
                        'Unable to refresh your events.'
                    );
                }
            });
    }

    viewParticipants(event: RunningEvent): void {

        this.selectedEvent.set(event);
        this.participants.set([]);
        this.participantsError.set('');
        this.participantsLoading.set(true);

        this.eventService.getParticipants(event.id).subscribe({
            next: response => {

                if (this.selectedEvent()?.id !== event.id) return;

                this.participants.set(response);
                this.participantsLoading.set(false);
            },
            error: () => {

                if (this.selectedEvent()?.id !== event.id) return;

                this.participantsLoading.set(false);

                this.participantsError.set(
                    'Unable to load participants.'
                );
            }
        });
    }

    formatPace(seconds: number): string {

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
    }
}