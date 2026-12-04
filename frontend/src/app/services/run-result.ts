import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RunningResult {
    id: number;
    distance: number;
    durationSeconds: number;
    completedAt: string;
    averagePace: number;
}

export interface CreateResultRequest {
    runnerId: number;
    distance: number;
    durationSeconds: number;
}

export interface RankingEntry {
    runnerId: number;
    name: string;
    totalDistance: number;
    totalRuns: number;
    averagePace: number;
}

export type RankingType = 'distance' | 'activity' | 'pace';

@Injectable({
    providedIn: 'root'
})
export class RunResult {

    private http = inject(HttpClient);

    private apiUrl = 'http://localhost:8080/api/results';

    getByRunner(runnerId: number): Observable<RunningResult[]> {

        return this.http.get<RunningResult[]>(
            `${this.apiUrl}/runner/${runnerId}`
        );
    }

    create(request: CreateResultRequest): Observable<RunningResult> {

        return this.http.post<RunningResult>(
            this.apiUrl,
            request
        );
    }

    getRanking(type: RankingType): Observable<RankingEntry[]> {
    return this.http.get<RankingEntry[]>(
        `${this.apiUrl}/ranking/${type}`
    );
}
}