import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { AuthService, decodeJwtPayload, TOKEN_KEY } from './auth.service';
import { testToken } from './test-token';

describe('AuthService', () => {
  const inOneHour = Math.floor(Date.now() / 1000) + 3600;

  function setup() {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    return { auth: TestBed.inject(AuthService), http: TestBed.inject(HttpTestingController) };
  }

  beforeEach(() => localStorage.clear());

  it('login stores token and exposes user and roles', () => {
    const { auth, http } = setup();
    const token = testToken({ upn: 'max', groups: ['admin', 'user'], exp: inOneHour });

    auth.login('max', 'passme').subscribe();
    const req = http.expectOne(`${environment.backendUrl}/security/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'max', password: 'passme' });
    req.flush(token);

    expect(localStorage.getItem(TOKEN_KEY)).toBe(token);
    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.userName()).toBe('max');
    expect(auth.hasRole('admin')).toBe(true);
  });

  it('logout removes token', () => {
    localStorage.setItem(TOKEN_KEY, testToken({ upn: 'susi', groups: ['user'], exp: inOneHour }));
    const { auth } = setup();
    expect(auth.isLoggedIn()).toBe(true);

    auth.logout();
    expect(auth.isLoggedIn()).toBe(false);
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('expired token counts as logged out', () => {
    localStorage.setItem(TOKEN_KEY, testToken({ upn: 'susi', exp: 1000 }));
    expect(setup().auth.isLoggedIn()).toBe(false);
  });

  it('decodeJwtPayload handles garbage', () => {
    expect(decodeJwtPayload('kein.jwt')).toEqual({});
    expect(decodeJwtPayload(null)).toEqual({});
  });
});
