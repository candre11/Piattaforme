import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ClubRunner {
    id: number;
    name: string;
    city: string;
}

export interface Club {
    id: number;
    name: string;
    city: string;
    description: string;
    owner: ClubRunner;
}

export interface Membership {
    id: number;
    runner: ClubRunner;
    club: Club;
    joinedAt: string;
}

export interface CreateClubRequest {
    name: string;
    city: string;
    description: string;
}

@Injectable({
    providedIn: 'root'
})
export class RunClub {

    private http = inject(HttpClient);

    private apiUrl = 'http://localhost:8080/api';

    getAll(): Observable<Club[]> {
        return this.http.get<Club[]>(
            `${this.apiUrl}/clubs`
        );
    }

    getByCity(city: string): Observable<Club[]> {
        return this.http.get<Club[]>(
            `${this.apiUrl}/clubs/city/${encodeURIComponent(city)}`
        );
    }

    create(
        ownerId: number,
        request: CreateClubRequest
    ): Observable<Club> {

        return this.http.post<Club>(
            `${this.apiUrl}/clubs`,
            request,
            { params: { ownerId } }
        );
    }

    getMyMemberships(runnerId: number): Observable<Membership[]> {

        return this.http.get<Membership[]>(
            `${this.apiUrl}/memberships/runner/${runnerId}`
        );
    }

    getMembers(clubId: number): Observable<Membership[]> {

        return this.http.get<Membership[]>(
            `${this.apiUrl}/memberships/club/${clubId}`
        );
    }

    join(runnerId: number, clubId: number): Observable<unknown> {

        return this.http.post(
            `${this.apiUrl}/memberships`,
            null,
            { params: { runnerId, clubId } }
        );
    }

    leave(runnerId: number, clubId: number): Observable<void> {

        return this.http.delete<void>(
            `${this.apiUrl}/memberships`,
            { params: { runnerId, clubId } }
        );
    }
}