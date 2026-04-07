import { computed, Injectable, signal } from '@angular/core';
import { BaseService } from '../../../core/services/base.service';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService extends BaseService {
  private _currentUser = signal<string | null>(this.getUserFromStorage());

  readonly isAuthenticated = computed(() => this._currentUser() != null);
  readonly currentUserName = computed(() => this._currentUser());

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    super();
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/user`, request)
      .pipe(
        tap(response => this.handleAuthSuccess(response))
      );
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/user/login`, request)
      .pipe(
        tap(response => this.handleAuthSuccess(response))
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    this._currentUser.set(null);
    this.router.navigate(['/login']);
  }

  handleAuthSuccess(response: AuthResponse): void {
    localStorage.setItem('token', response.tokens.accessToken);
    localStorage.setItem('userName', response.name);
    this._currentUser.set(response.name);
  }

  private getUserFromStorage(): string | null {
    return localStorage.getItem('userName');
  }
}
