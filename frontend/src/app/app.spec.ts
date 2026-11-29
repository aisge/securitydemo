import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { AuthService } from './auth/auth.service';

function authMock(loggedIn: boolean) {
  return {
    isLoggedIn: signal(loggedIn),
    userName: signal(loggedIn ? 'max' : ''),
    roles: signal(loggedIn ? ['admin', 'user'] : []),
    logout: vi.fn(),
  };
}

describe('App', () => {
  async function render(loggedIn: boolean) {
    const auth = authMock(loggedIn);
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return { auth, element: fixture.nativeElement as HTMLElement };
  }

  it('shows no user info when logged out', async () => {
    const { element } = await render(false);
    expect(element.querySelector('.user')).toBeNull();
  });

  it('shows user and roles, logout navigates to login', async () => {
    const { auth, element } = await render(true);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    expect(element.querySelector('.user')?.textContent).toContain('max (admin, user)');
    (element.querySelector('.user button') as HTMLButtonElement).click();
    expect(auth.logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
