import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, filter, of, startWith, switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  formValue = toSignal(
    this.form.valueChanges.pipe(
      startWith(this.form.getRawValue())
    ),
    { initialValue: this.form.getRawValue() }
  );

  isValid = computed(() => this.form.valid);
  email = computed(() => this.formValue().email);
  password = computed(() => this.formValue().password);

  private submitTrigger = signal<null | { email: string; password: string }>(null);

  loginFlow = toSignal(
    toObservable(this.submitTrigger).pipe(
      filter((v): v is { email: string; password: string } => !!v),

      tap(() => {
        this.isLoading.set(true);
        this.errorMessage.set(null);
      }),

      switchMap((credentials) =>
        this.authService.login(credentials).pipe(
          tap(() => {
            this.router.navigate(['/movies']);
          }),

          catchError((err) => {
            this.errorMessage.set(
              err.status === 401
                ? 'Email ou senha incorretos.'
                : 'Erro ao fazer login. Tente novamente.'
            );
            return of(null);
          })
        )
      ),

      tap(() => this.isLoading.set(false))
    ),
    { initialValue: null }
  );

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitTrigger.set(this.form.getRawValue());
  }

  get emailField() { return this.form.get('email'); }
  get passwordField() { return this.form.get('password'); }
}
