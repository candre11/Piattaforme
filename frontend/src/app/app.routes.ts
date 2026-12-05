import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Dashboard } from './pages/dashboard/dashboard';
import { PaceMatch } from './pages/pace-match/pace-match';
import { RunClubs } from './pages/run-clubs/run-clubs';
import { Events } from './pages/events/events';
import { Performance } from './pages/performance/performance';
import { Leaderboard } from './pages/leaderboard/leaderboard';
import { Challenges } from './pages/challenges/challenges';

import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        component: Home
    },
    {
        path: 'login',
        component: Login
    },
    {
        path: 'register',
        component: Register
    },
    {
        path: 'dashboard',
        component: Dashboard,
        canActivate: [authGuard]
    },
    {
    path: 'pace-match',
    component: PaceMatch,
    canActivate: [authGuard]
    },
    {
    path: 'run-clubs',
    component: RunClubs,
    canActivate: [authGuard]
    },
    {
    path: 'events',
    component: Events,
    canActivate: [authGuard]
    },
    {
    path: 'performance',
    component: Performance,
    canActivate: [authGuard]
    },
    {
    path: 'leaderboard',
    component: Leaderboard,
    canActivate: [authGuard]
    },
    {
        path: 'challenges',
        component: Challenges,
        canActivate: [authGuard]
    },
    {
        path: '**',
        redirectTo: ''
    }
];