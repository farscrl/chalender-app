import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { NotificationsService } from '../../../shared/services/notifications.service';

class NotificationService {
}

@Component({
    selector: 'app-register',
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule]
})
export class RegisterComponent implements OnInit {
    private authService = inject(AuthenticationService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private fb = inject(FormBuilder);
    private notificationsService = inject(NotificationsService);

    f: FormGroup = new FormGroup<any>({});

    didSubmit = false;

    ngOnInit(): void {
        this.initForm();
    }

    register() {
        this.f.markAllAsTouched();

        if (!this.f.valid) {
            return;
        }

        this.didSubmit = true;
        this.notificationsService.clearMessages();
        this.authService.register(this.f.value.email, this.f.value.password, this.f.value.firstName, this.f.value.lastName, this.f.value.organisation).subscribe(token => {
            this.notificationsService.successMessage(
                'Registrà cun success',
                "Ti retschaivas bainprest in e-mail. Confermar p.pl. tia adressa dad e-mail per cuntinuar."
            );
            this.router.navigateByUrl("/user/login");
        }, error => {
            console.error(error);
            this.didSubmit = false;

            if (error.error.message === 'Email Address already in use!') {
                this.notificationsService.errorMessage(
                    'Gia registrà',
                    "I exista gia in conto cun questa adressa dad e-mail."
                );
            } else {
                this.notificationsService.errorMessage(
                    'Errur nunenconuschenta',
                    "Igl è capità ina errur nunenconuschenta durant sa regisrar. Empruvar p.pl. pli tard anc ina giada"
                );
            }
        });
    }

    isFieldInvalid(fieldName: string) {
        return this.f.get(fieldName)!.invalid && (this.f.get(fieldName)!.dirty || this.f.get(fieldName)!.touched);
    }

    isFieldError(fieldName: string, errorName: string) {
        const field = this.f.get(fieldName)!;
        return field.hasError(errorName);
    }

    private initForm() {
        this.f = this.fb.group({
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            organisation: [''],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(8)]],
        });
    }
}
