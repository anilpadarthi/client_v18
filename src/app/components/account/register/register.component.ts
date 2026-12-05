import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  registerForm: FormGroup;
  hidePassword = true;
  confirmationMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      shopName: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/[A-Z]/),
        Validators.pattern(/[a-z]/),
        Validators.pattern(/[0-9]/)
      ]],
      address: ['', [Validators.required, Validators.maxLength(250)]],
      vatNumber: ['', [Validators.maxLength(20)]],
      postcode: ['', [Validators.required, Validators.maxLength(12)]]
    });
  }

  submit(): void {
    this.registerForm.markAllAsTouched();
    this.confirmationMessage = '';

    if (this.registerForm.invalid) {
      return;
    }

    this.confirmationMessage =
      'Your details are valid. Account registration is not connected yet.';
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
