import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { Message } from '../../../shared/data/notifications';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { NgbAlert } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-delete-account',
    templateUrl: './delete-account.component.html',
    styleUrls: ['./delete-account.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgbAlert, FormsModule, ReactiveFormsModule, TranslatePipe]
})
export class DeleteAccountComponent {
    private authService = inject(AuthenticationService);
    private router = inject(Router);
    private notificationsService = inject(NotificationsService);
    private translateService = inject(TranslateService);

    f: FormGroup;
    didSubmit = false;

    errorMessage?: Message;

    constructor() {
        const fb = inject(FormBuilder);

        this.f = fb.group({
            deleteType: ['', Validators.required],
            password: ['', Validators.required],
        });
    }

    isFieldInvalid(fieldName: string) {
        return this.f.get(fieldName)!.invalid && (this.f.get(fieldName)!.dirty || this.f.get(fieldName)!.touched);
    }

    delete() {
        this.f.markAllAsTouched();

        if (!this.f.valid) {
            return;
        }

        this.errorMessage = undefined;
        this.didSubmit = true;
        this.authService.deleteProfile(this.f.get('password')?.value, this.f.get('deleteType')?.value).subscribe(() => {
                this.notificationsService.successMessage(
                    this.translateService.instant('FORMS.DELETE_USER.SUCCESS_TITLE'),
                    this.translateService.instant('FORMS.DELETE_USER.SUCCESS_DESCRIPTION')
                );
                this.authService.logout();
                this.router.navigateByUrl('/');
            },
            (error) => {
                this.didSubmit = false;
                if (error.error && error.error.error && error.error.error === 'Unauthorized') {
                    this.errorMessage = {
                        type: 'danger',
                        title: this.translateService.instant('FORMS.DELETE_USER.ERROR_PW_TITLE'),
                        message: this.translateService.instant('FORMS.DELETE_USER.ERROR_PW_DESCRIPTION'),
                    };
                } else {
                    console.error(error);
                    this.errorMessage = {
                        type: 'danger',
                        title: this.translateService.instant('FORMS.DELETE_USER.ERROR_TITLE'),
                        message: this.translateService.instant('FORMS.DELETE_USER.ERROR_DESCRIPTION'),
                    };
                }
            });
    }

    cancel() {
        this.router.navigate(['/user/profile']);
    }
}
