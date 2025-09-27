import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
  ValidationErrors,
} from '@angular/forms';
import { NgIf } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FirstKeyPipe } from '../../shared/pipes/first-key.pipe';
import { AuthService } from '../../shared/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, CommonModule, FirstKeyPipe],
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.css',
})
export class RegistrationComponent {
  form: FormGroup;
  isSubmitted: boolean = false;
  constructor(
    public fb: FormBuilder,
    private service: AuthService,
    private toastr: ToastrService
  ) {
    this.form = this.fb.group(
      {
        fullName: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.pattern(/^(?=.*[!@#$%^&*(),.?":{}|<>_\-]).+$/),
          ],
        ],
        confirmPassword: [''],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  passwordMatchValidator: ValidatorFn = (control: AbstractControl): null => {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (password && confirmPassword && password.value != confirmPassword.value)
      confirmPassword?.setErrors({ passwordMismatch: true });
    else confirmPassword?.setErrors(null);
    return null;
  };

  onSubmit() {
    this.isSubmitted = true;
    // console.log(this.form.value);

    if (this.form.valid) {
      this.service.createUser(this.form.value).subscribe({
        next: (res: any) => {
          if (res.succeeded) {
            this.form.reset();
            this.isSubmitted = false;
            this.toastr.success('User created successfully.', 'Success');
          } else {
            console.log('response : ', res);
          }
        },
        error: (err) => {
          if (err.error.errors){
err.error.errors.forEach((x: any) => {
            switch (x.code) {
              case 'DuplicateUserName': 
                break;
              case 'DuplicateEmail': 
                this.toastr.error('Email already exists.', 'Error');
                break;

              default:
                this.toastr.error('Contact the developer', 'Error');
                console.log(x);
                break;
            }
          });
          }
          else
            console.log('error : ', err);
          
        },
      });
    }
  }

  hasDisplayError(controlName: string): Boolean {
    const control = this.form.get(controlName);
    return (
      Boolean(control?.invalid) &&
      (this.isSubmitted || Boolean(control?.touched))
    );
  }
}
