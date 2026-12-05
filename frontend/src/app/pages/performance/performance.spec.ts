import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import {
    provideHttpClientTesting,
    HttpTestingController
} from '@angular/common/http/testing';

import { Performance } from './performance';

describe('Performance', () => {

    beforeEach(async () => {

        await TestBed.configureTestingModule({
            imports: [Performance],
            providers: [
                provideRouter([]),
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        }).compileComponents();

    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
    });

    it('should create', async () => {

        const fixture = TestBed.createComponent(Performance);
        const http = TestBed.inject(HttpTestingController);

        fixture.detectChanges();

        const profileRequests = http.match(
            'http://localhost:8080/api/runners/me'
        );

        for (const request of profileRequests) {

            expect(request.request.method).toBe('GET');

            request.flush({
                id: 3,
                name: 'Test Runner',
                email: 'test@example.com',
                city: 'Cosenza',
                averagePace: 320,
                preferredDistance: 10,
                level: 'INTERMEDIATE'
            });
        }

        const listRequests = http.match({
            method: 'GET'
        });

        for (const request of listRequests) {
            request.flush([]);
        }

        await fixture.whenStable();
        fixture.detectChanges();

        expect(fixture.componentInstance).toBeTruthy();

    });
});
