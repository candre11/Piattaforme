import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { Auth } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

    const auth = inject(Auth);
    const router = inject(Router);

    const token = auth.getToken();

    if (!req.url.startsWith('http://localhost:8080/api/') ||
        req.url.startsWith('http://localhost:8080/api/auth/')) {
        return next(req);
    }

    const authRequest = token
        ? req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        })
        : req;

    return next(authRequest).pipe(
        catchError(error => {

            if (error.status === 401 &&
                auth.getToken() === token) {
                auth.logout();
                router.navigate(['/login']);
            }

            return throwError(() => error);
        })
    );
};