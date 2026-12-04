import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Club, ClubRunner } from './run-club';

export interface RunningEvent {
    id: number;
    name: string;
    description: string;
    eventDate: string;
    meetingPoint: string;
    distance: number;
    targetPace: number;
    maxParticipants: number;
    club: Club;
}

export interface EventParticipation {
    id: number;
    runner: ClubRunner;
    event: RunningEvent;
    joinedAt: string;
}

export interface CreateEventRequest {
    name: string;
    description: string;
    eventDate: string;
    meetingPoint: string;
    distance: number;
    targetPace: number;
    maxParticipants: number;
}

@Injectable({
    providedIn: 'root'
})
export class RunEvent {

    private http = inject(HttpClient);

    private apiUrl = 'http://localhost:8080/api';

    getAll(): Observable<RunningEvent[]> {

        return this.http.get<RunningEvent[]>(
            `${this.apiUrl}/events`
        );
    }

    getUpcoming(): Observable<RunningEvent[]> {

        return this.http.get<RunningEvent[]>(
            `${this.apiUrl}/events/upcoming`
        );
    }

    getByCity(city: string): Observable<RunningEvent[]> {

        return this.http.get<RunningEvent[]>(
            `${this.apiUrl}/events/city/${encodeURIComponent(city)}`
        );
    }

    create(
        clubId: number,
        request: CreateEventRequest
    ): Observable<RunningEvent> {

        return this.http.post<RunningEvent>(
            `${this.apiUrl}/events`,
            request,
            { params: { clubId } }
        );
    }

    getMyParticipations(
        runnerId: number
    ): Observable<EventParticipation[]> {

        return this.http.get<EventParticipation[]>(
            `${this.apiUrl}/participations/runner/${runnerId}`
        );
    }

    getParticipants(
        eventId: number
    ): Observable<EventParticipation[]> {

        return this.http.get<EventParticipation[]>(
            `${this.apiUrl}/participations/event/${eventId}`
        );
    }

    getAvailable(eventId: number): Observable<number> {

        return this.http.get<number>(
            `${this.apiUrl}/participations/available/${eventId}`
        );
    }

    join(runnerId: number, eventId: number): Observable<unknown> {

        return this.http.post(
            `${this.apiUrl}/participations`,
            null,
            { params: { runnerId, eventId } }
        );
    }

    leave(runnerId: number, eventId: number): Observable<void> {

        return this.http.delete<void>(
            `${this.apiUrl}/participations`,
            { params: { runnerId, eventId } }
        );
    }
}