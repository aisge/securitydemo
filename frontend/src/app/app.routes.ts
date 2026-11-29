import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { Login } from './login/login';
import { Students } from './students/students';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'students', component: Students, canActivate: [authGuard] },
  { path: '**', redirectTo: 'students' },
];
