import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

/** Key im LocalStorage - auch der authInterceptor liest das Token von dort. */
export const TOKEN_KEY = 'token';

/** Claims, die das Backend (SecurityEndpoint.generateToken) ins Token schreibt. */
export interface JwtClaims {
  upn?: string; // User Principal Name = username
  groups?: string[]; // Rollen
  exp?: number; // Ablaufzeitpunkt (Sekunden seit 1970)
  iss?: string;
  [claim: string]: unknown;
}

/**
 * Login gegen POST /security/login. Das Backend liefert das signierte JWT als Text,
 * das Token wird im LocalStorage gespeichert (überlebt einen Reload).
 * Login-Zustand, User und Rollen als Signals (Angular ist zoneless).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly token = signal<string | null>(readToken());

  readonly claims = computed(() => decodeJwtPayload(this.token()));
  readonly isLoggedIn = computed(() => this.token() !== null && !isExpired(this.claims()));
  readonly userName = computed(() => this.claims().upn ?? '');
  /** Rollen nur zur Anzeige - geprüft wird im Backend (@RolesAllowed)! */
  readonly roles = computed(() => this.claims().groups ?? []);

  login(username: string, password: string): Observable<string> {
    return this.http
      .post(`${environment.backendUrl}/security/login`, { username, password }, { responseType: 'text' })
      .pipe(tap((token) => this.setToken(token)));
  }

  logout(): void {
    this.setToken(null);
  }

  hasRole(role: string): boolean {
    return this.roles().includes(role);
  }

  private setToken(token: string | null): void {
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
    } catch {
      // LocalStorage nicht verfügbar (z.B. privater Modus) - Token nur im Speicher
    }
    this.token.set(token);
  }
}

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function isExpired(claims: JwtClaims): boolean {
  return claims.exp !== undefined && claims.exp * 1000 < Date.now();
}

/**
 * Payload (2. Teil des JWT) Base64url-dekodieren. Die Signatur wird hier NICHT geprüft -
 * das macht nur das Backend mit dem Public Key.
 */
export function decodeJwtPayload(token: string | null): JwtClaims {
  if (!token) {
    return {};
  }
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      Array.from(atob(base64), (c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''),
    );
    return JSON.parse(json);
  } catch {
    return {};
  }
}
