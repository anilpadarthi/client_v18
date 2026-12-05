import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountService } from '../../../services/account.service';



function passwordMatchValidator(
  control: AbstractControl
): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!confirmPassword) return null;

  return password === confirmPassword
    ? null
    : { passwordMismatch: true };
}
@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})

export class ResetPasswordComponent implements OnInit {

  showNewPassword = false;
  showConfirmPassword = false;
  token = '';
  isTokenValid = false;
  isVerifying = true;
  errorMessage = '';
  loading = false;
  submitted = false
  successMessage = '';

  @Output() passwordSubmit = new EventEmitter<string>();

  resetForm: FormGroup;

  hidePassword = true;
  hideConfirmPassword = true;




  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private accountService: AccountService
  ) {

    this.resetForm = this.fb.group(
      {
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(8),
            Validators.pattern(/[A-Z]/),
            Validators.pattern(/[a-z]/),
            Validators.pattern(/[0-9]/)
          ]
        ],
        confirmPassword: ['', Validators.required]
      },
      { validators: passwordMatchValidator }
    );
  }

  ngOnInit(): void {

    this.token =
      this.route.snapshot.paramMap.get('token') ||
      this.route.snapshot.queryParamMap.get('token') ||
      '';

    if (!this.token) {
      this.isVerifying = false;
      this.errorMessage = 'Invalid password reset link.';
      return;
    }

    this.accountService.verifyResetToken(this.token)
      .subscribe({
        next: () => {
          this.isTokenValid = true;
          this.isVerifying = false;
        },
        error: (error: HttpErrorResponse) => {
          this.isTokenValid = false;
          this.isVerifying = false;
          this.errorMessage = this.getRequestErrorMessage(
            error,
            'Your password reset link is invalid or expired.'
          );
        }
      });
  }

  

  passwordMatchValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const password = control.get('newPassword')?.value;
    const confirmPassword =
      control.get('confirmPassword')?.value;

    if (!password || !confirmPassword) {
      return null;
    }

    return password === confirmPassword
      ? null
      : { passwordMismatch: true };
  }

  submit(): void {

    if (this.resetForm.invalid || !this.token) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const request = {
      token: this.token,
      newPassword: this.resetForm.value.password!,
      confirmPassword: this.resetForm.value.confirmPassword!
    };

    this.accountService.resetPassword(request)
      .subscribe({
        next: (response) => {

          this.loading = false;
          this.submitted = true;

          this.successMessage =
            'Your password has been reset successfully.';

          this.token = '';
        },
        error: (error: HttpErrorResponse) => {
          this.loading = false;
          this.errorMessage = this.getRequestErrorMessage(
            error,
            'Unable to reset password. Please request a new link.'
          );
        }
      });
  }

  private getRequestErrorMessage(error: HttpErrorResponse, fallback: string): string {
    const responseError = error.error;
    const message = typeof responseError === 'string'
      ? responseError
      : responseError?.message;

    return typeof message === 'string' && message.trim()
      ? message
      : fallback;
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }



  get password() {
    return this.resetForm.get('password');
  }

  get confirmPassword() {
    return this.resetForm.get('confirmPassword');
  }

  // Live password requirements

  get hasMinLength(): boolean {
    return (this.password?.value || '').length >= 8;
  }

  get hasUppercase(): boolean {
    return /[A-Z]/.test(this.password?.value || '');
  }

  get hasLowercase(): boolean {
    return /[a-z]/.test(this.password?.value || '');
  }

  get hasNumber(): boolean {
    return /[0-9]/.test(this.password?.value || '');
  }

  get passwordsMatch(): boolean {
    return !!this.confirmPassword?.value &&
      this.password?.value === this.confirmPassword?.value;
  }

  get passwordMismatch(): boolean {
    return !!this.confirmPassword?.value &&
      this.resetForm.hasError('passwordMismatch');
  }

  get allRulesPassed(): boolean {
    return this.hasMinLength &&
      this.hasUppercase &&
      this.hasLowercase &&
      this.hasNumber;
  }

  togglePassword(): void {
    this.hidePassword = !this.hidePassword;
  }

  toggleConfirmPassword(): void {
    this.hideConfirmPassword = !this.hideConfirmPassword;
  }

  updatePassword(): void {
    this.submitted = true;

    if (this.resetForm.invalid || !this.allRulesPassed) {
      this.resetForm.markAllAsTouched();
      return;
    }

    const newPassword = this.password?.value;

    // Emit password to parent component.
    // Connect your password reset API here.
    this.passwordSubmit.emit(newPassword);
  }
}