import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { authInterceptor } from './auth.interceptor';
import { AuthService, TOKEN_KEY } from './auth.service';

describe('authInterceptor', () => {
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    return { client: TestBed.inject(HttpClient), http: TestBed.inject(HttpTestingController) };
  }

  beforeEach(() => localStorage.clear());

  it('adds bearer token for backend requests', () => {
    localStorage.setItem(TOKEN_KEY, 'abc');
    const { client, http } = setup();
    client.get(`${environment.backendUrl}/students`).subscribe();
    expect(http.expectOne(`${environment.backendUrl}/students`).request.headers.get('Authorization')).toBe('Bearer abc');
  });

  it('does not send token to other hosts', () => {
    localStorage.setItem(TOKEN_KEY, 'abc');
    const { client, http } = setup();
    client.get('https://example.com/data').subscribe();
    expect(http.expectOne('https://example.com/data').request.headers.has('Authorization')).toBe(false);
  });

  it('logs out and redirects to login on 401', () => {
    localStorage.setItem(TOKEN_KEY, 'abc');
    const { client, http } = setup();
    const logout = vi.spyOn(TestBed.inject(AuthService), 'logout');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    client.get(`${environment.backendUrl}/students`).subscribe({ error: () => {} });
    http.expectOne(`${environment.backendUrl}/students`).flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
