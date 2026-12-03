import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MatchResult {
    id: number;
    name: string;
    city: string;
    averagePace: number;
    score: number;
}

@Injectable({
    providedIn: 'root'
})
export class PaceMatch {

    private http = inject(HttpClient);

    private apiUrl = 'http://localhost:8080/api/matches';

    getMatches(runnerId: number): Observable<MatchResult[]> {

        return this.http.get<MatchResult[]>(
            `${this.apiUrl}/${runnerId}`
        );
    }
}