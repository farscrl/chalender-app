import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { AuthenticationService } from '../../../shared/services/authentication.service';
import { NotificationsService } from '../../../shared/services/notifications.service';
import { NgbAlert } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-confirm-email',
    templateUrl: './confirm-email.component.html',
    styleUrls: ['./confirm-email.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgbAlert]
})
export class ConfirmEmailComponent implements OnInit {
    private authService = inject(AuthenticationService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private notificationsService = inject(NotificationsService);

    private code?: string;

    isCurrentlyValidating = true;
    showCodeEmptyError = false;
    showInvalidCodeError = false;

    ngOnInit() {
        this.route.queryParams
            .subscribe(params => {
                    this.code = params['code'];
                    this.validateCode();
                }
            );
    }

    private validateCode(): void {
        if (!this.code || this.code.length === 0) {
            this.isCurrentlyValidating = false;
            this.showCodeEmptyError = true;
            return;
        }

        this.authService.confirmEmail(this.code).subscribe(() => {
            this.isCurrentlyValidating = false;
            this.notificationsService.successMessage(
                "Confermà cun success tia adressa dad email",
                "Ti pos ussa s’annunziar."
            );
            this.router.navigateByUrl("/user/login");
        }, () => {
            this.isCurrentlyValidating = false;
            this.showInvalidCodeError = true;
        });
    }
}
