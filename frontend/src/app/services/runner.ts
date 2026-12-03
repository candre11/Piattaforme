import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RunnerProfile {
    id: number;
    name: string;
    email: string;
    city: string;
    averagePace: number;
    preferredDistance: number;
    level: string;
}

@Injectable({
    providedIn: 'root'
})
export class Runner {

    private http = inject(HttpClient);

    private apiUrl = 'http://localhost:8080/api/runners';

    getMe(): Observable<RunnerProfile> {
        return this.http.get<RunnerProfile>(
            `${this.apiUrl}/me`
        );
    }
}