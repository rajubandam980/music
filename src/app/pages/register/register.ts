import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {

  showPassword = false;
  submitted = false;
  message = '';

  form = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: Validators.required }),
    lastName: new FormControl('', { nonNullable: true, validators: Validators.required }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*[^A-Za-z]).*$/),
      ],
    }),
    confirmPassword: new FormControl('', { nonNullable: true, validators: Validators.required }),
  });

  get password(): string {
    return this.form.controls.password.value;
  }

  get hasLetter(): boolean {
    return /[A-Za-z]/.test(this.password);
  }

  get hasNumber(): boolean {
    return /[^A-Za-z]/.test(this.password);
  }

  get passwordMismatch(): boolean {
    const confirm = this.form.controls.confirmPassword;
    return (confirm.touched || this.submitted) && confirm.value !== this.password;
  }

  showError(name: 'firstName' | 'lastName' | 'email' | 'password'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted);
  }

  onSubmit(): void {
    this.submitted = true;
    this.message = '';

    if (this.form.invalid || this.passwordMismatch) return;

    // TODO: send this.form.getRawValue() to your backend here
    this.message = 'Form is valid. Sign-up is not connected to a server yet.';
  }
}