import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface AuthResponse {
    token: string;
    runnerId: number;
    name: string;
    email: string;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    city: string;
    averagePace: number;
    preferredDistance: number;
    level: string;
}

@Injectable({
    providedIn: 'root'
})
export class Auth {

    private http = inject(HttpClient);

    private apiUrl = 'http://localhost:8080/api/auth';

    login(email: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(
            `${this.apiUrl}/login`,
            { email, password }
        ).pipe(
            tap(response => this.saveSession(response))
        );
    }

    register(request: RegisterRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(
            `${this.apiUrl}/register`,
            request
        ).pipe(
            tap(response => this.saveSession(response))
        );
    }

    private saveSession(response: AuthResponse): void {
        sessionStorage.setItem('token', response.token);
        sessionStorage.setItem('runnerId', String(response.runnerId));
        sessionStorage.setItem('name', response.name);
    }

    getToken(): string | null {
        return sessionStorage.getItem('token');
    }

    isLoggedIn(): boolean {
        return !!this.getToken();
    }

    logout(): void {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('runnerId');
        sessionStorage.removeItem('name');
    }
}