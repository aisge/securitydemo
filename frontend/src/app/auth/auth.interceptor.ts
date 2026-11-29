import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService, TOKEN_KEY } from './auth.service';

/**
 * Hängt das Token als "Authorization: Bearer ..." an alle Requests ans Backend.
 * Bei 401 (Token fehlt/abgelaufen/ungültig) -> abmelden und zur Login-Seite.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const token = localStorage.getItem(TOKEN_KEY);
  const toBackend = req.url.startsWith(environment.backendUrl);
  const request =
    token && toBackend ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(request).pipe(
    catchError((err: unknown) => {
      const isLogin = req.url.endsWith('/security/login');
      if (err instanceof HttpErrorResponse && err.status === 401 && toBackend && !isLogin) {
        auth.logout();
        router.navigate(['/login']);
      }
      return throwError(() => err);
    }),
  );
};
