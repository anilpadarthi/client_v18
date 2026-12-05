
import { Component, HostListener } from '@angular/core';
import { ToasterService } from '../../../services/toaster.service';
import { AuthService } from '../../../services/auth.service';
import { GeolocationService } from '../../../services/geolocation.service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { environment } from '../../../../environments/environment';
import { ForgotPasswordDialogComponent } from './forgot-password-dialog/forgot-password-dialog.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})


export class LoginComponent {
  loginForm!: FormGroup;
  isValidLogin = true;
  hidePassword = true;
  showPassword = false;
  isMobile = false;
  geoLocation: any;
  registerFormVisible = false;
  geoLocationPromise: Promise<any> | null = null;
  errorMessage = '';
  loading = false;


  constructor(private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private toasterService: ToasterService,
    private geolocationService: GeolocationService,
    private dialog: MatDialog,
  ) {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  checkScreenSize() {
    this.isMobile = window.innerWidth < 768;
  }

  ngOnInit() {
    let mode = this.route.snapshot.paramMap.get('mode');

    this.loginForm = new FormGroup({
      username: new FormControl("", [Validators.required]),
      password: new FormControl("", [Validators.required, Validators.minLength(6)]),
      remember: new FormControl<boolean>(false),
      loginMode: new FormControl<string>(mode ?? 'Agent', [Validators.required])
    });
    this.fetchLocation();
  }

  public hasError = (controlName: string, errorName: string) => {
    return this.loginForm.controls[controlName].hasError(errorName);
  };

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
    this.showPassword = this.hidePassword === false;
  }

  async submitLogin(): Promise<void> {
    if (this.loginForm.value.loginMode !== 'Agent' && this.loginForm.value.loginMode !== 'Retailer') {
      this.toasterService.showMessage('Please select a login mode before proceeding.');
      return;
    }

    this.loginForm.markAllAsTouched();
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    const loginMode = this.loginForm.value.loginMode;
    const requestBody: any = {
      username: this.loginForm.value.username,
      password: this.loginForm.value.password,
      mode: this.loginForm.value.loginMode
    };

    if (loginMode === 'agent') {
      if (this.geoLocation == null) {
        if (!this.geoLocationPromise) {
          this.fetchLocation();
        }

        const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
        await Promise.race([this.geoLocationPromise || Promise.resolve(null), wait(5000)]);
      }

      if (this.geoLocation == null) {
        this.loading = false;
        const message = 'Please turn on location services to proceed further.';
        this.errorMessage = message;
        this.toasterService.showMessage(message);
        return;
      }

      requestBody.latitude = String(this.geoLocation.latitude);
      requestBody.longitude = String(this.geoLocation.longitude);
    }

    const loginRequest = loginMode === 'retailer'
      ? this.authService.retailerLogin(requestBody)
      : this.authService.login(requestBody);

    loginRequest.subscribe({
      next: (response: any) => {
        this.loading = false;
        this.authService.storeTokens(response);
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.loading = false;
        if (err && err.status === 0) {
          this.errorMessage = 'Service is down';
          this.toasterService.showMessage(this.errorMessage);
          return;
        }

        const apiMessage = err?.error?.message
          || err?.error
          || err?.message
          || 'Invalid username or password';
        this.errorMessage = typeof apiMessage === 'string'
          ? apiMessage
          : 'Invalid username or password';
        this.toasterService.showMessage(this.errorMessage);
      }
    });
  }

  async submit(): Promise<void> {
    await this.submitLogin();
  }

  fetchLocation(): void {
    if (environment.isGeoLocationTurnOn) {
      this.geoLocationPromise = this.geolocationService.getCurrentLocation()
        .then((position) => {
          this.geoLocation = position.coords;
          return position;
        })
        .catch((error) => {
          console.error('Geolocation error:', error);
          switch (error.code) {
            case 1:
              console.error('Permission denied.');
              break;
            case 2:
              console.error('Position unavailable.');
              break;
            case 3:
              console.error('Timeout.');
              break;
            default:
              console.error('Unknown error.');
          }
          return null;
        });
    }
    else {
      this.geoLocation = {
        latitude: '17.17',
        longitude: '17.17'
      };
    }
  }



  forgotPassword(): void {
    if (this.loginForm.value.loginMode !== 'Agent' && this.loginForm.value.loginMode !== 'Retailer') {
      this.toasterService.showMessage('Please select a login mode before proceeding.');
      return;
    }

    this.dialog.open(ForgotPasswordDialogComponent, {
      width: '760px',
      maxWidth: '90vw',
      disableClose: true,
      autoFocus: false,
      panelClass: 'forgot-password-dialog-panel',
      data: { mode: this.loginForm.value.loginMode }
    });
  }

  register(): void {
    this.router.navigate(['/register']);
  }

  cancelRegistration(): void {
    // this.registerFormVisible = false;
  }

  contactSupport(): void {
    // Open support page / modal
    // Example:
    // this.router.navigate(['/support']);
  }

  submitRegistration(registration: Record<string, string | null>): void {
    // console.log('Registration submitted. Connect API here.', registration);
    // this.errorMessage = 'Registration submitted successfully.';
    // this.cancelRegistration();
  }



}