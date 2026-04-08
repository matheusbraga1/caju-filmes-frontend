import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, filter, of, startWith, switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoading = signal(false);
  errorMassage = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    birthDate: ['', [Validators.required]]
  });

  formValue = toSignal(
    this.form.valueChanges.pipe(
      startWith(this.form.getRawValue())
    ),
    { initialValue: this.form.getRawValue() }
  );

  isValid = computed(() => this.form.valid);
  name = computed(() => this.formValue().name);
  email = computed(() => this.formValue().email);
  password = computed(() => this.formValue().password);
  birthDate = computed(() => this.formValue().birthDate);

  private submitTrigger = signal<null | {
    name: string;
    email: string;
    password: string;
    birthDate: string;
  }>(null);

  registerFlow = toSignal(
    toObservable(this.submitTrigger).pipe(
      filter((v): v is { 
        name: string;
        email: string; 
        password: string;
        birthDate: string;
      } => !!v),

      tap(() => {
        this.isLoading.set(true);
        this.errorMassage.set(null);
      }),

      switchMap((credentials) => 
        this.authService.register(credentials).pipe(
          tap(() => {
            this.router.navigate(['/login']);
          }),

          catchError((err) => {
            this.errorMassage.set(
              err.status === 409
                ? 'Email já cadastrado.'
                : 'Erro ao criar conta. Tente novamente.'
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

  get nameField() { return this.form.get('name'); }
  get emailField() { return this.form.get('email'); }
  get passwordField() { return this.form.get('password'); }
  get birthDateField() { return this.form.get('birthDate'); }
}
