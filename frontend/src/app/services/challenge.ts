import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Club, ClubRunner } from './run-club';

export interface RunningChallenge {
    id: number;
    name: string;
    description: string;
    startDate: string;
    endDate: string;
    targetDistance: number;
    club: Club;
}

export interface ChallengeParticipation {
    id: number;
    runner: ClubRunner;
    challenge: RunningChallenge;
    joinedAt: string;
}

export interface ChallengeProgress {
    challengeId: number;
    runnerId: number;
    runnerName: string;
    targetDistance: number;
    completedDistance: number;
    remainingDistance: number;
    percentage: number;
    completed: boolean;
}

export interface CreateChallengeRequest {
    name: string;
    description: string;
    startDate: string;
    endDate: string;
    targetDistance: number;
}

@Injectable({
    providedIn: 'root'
})
export class Challenge {

    private http = inject(HttpClient);

    private apiUrl = 'http://localhost:8080/api';

    getAll(): Observable<RunningChallenge[]> {

        return this.http.get<RunningChallenge[]>(
            `${this.apiUrl}/challenges`
        );
    }

    getActive(): Observable<RunningChallenge[]> {

        return this.http.get<RunningChallenge[]>(
            `${this.apiUrl}/challenges/active`
        );
    }

    create(
        clubId: number,
        request: CreateChallengeRequest
    ): Observable<RunningChallenge> {

        return this.http.post<RunningChallenge>(
            `${this.apiUrl}/challenges`,
            request,
            { params: { clubId } }
        );
    }

    getMyParticipations(
        runnerId: number
    ): Observable<ChallengeParticipation[]> {

        return this.http.get<ChallengeParticipation[]>(
            `${this.apiUrl}/challenge-participations/runner/${runnerId}`
        );
    }

    join(
        runnerId: number,
        challengeId: number
    ): Observable<unknown> {

        return this.http.post(
            `${this.apiUrl}/challenge-participations`,
            null,
            { params: { runnerId, challengeId } }
        );
    }

    getProgress(
        runnerId: number,
        challengeId: number
    ): Observable<ChallengeProgress> {

        return this.http.get<ChallengeProgress>(
            `${this.apiUrl}/challenge-participations/progress`,
            { params: { runnerId, challengeId } }
        );
    }

    getLeaderboard(
        challengeId: number
    ): Observable<ChallengeProgress[]> {

        return this.http.get<ChallengeProgress[]>(
            `${this.apiUrl}/challenge-participations/leaderboard/${challengeId}`
        );
    }
}