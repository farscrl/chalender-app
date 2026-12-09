import { Component, ChangeDetectionStrategy, inject, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbAlert } from "@ng-bootstrap/ng-bootstrap";
import { UserFormService } from '../../../user-area/services/user-form.service';
import { AdminService } from '../../../shared/services/admin.service';
import { UserComponent } from '../../../shared/components/forms/user/user.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-change-user',
    templateUrl: './change-user.component.html',
    styleUrls: ['./change-user.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgbAlert, UserComponent, TranslatePipe]
})
export class ChangeUserComponent implements OnInit {
    ufs = inject(UserFormService);
    private adminService = inject(AdminService);
    private modal = inject(NgbActiveModal);

    @Input() userId: string = '';

    didSubmit = false;
    showError = false;

    ngOnInit() {
        this.adminService.getUser(this.userId).subscribe(userDto => {
            this.ufs.setDto(userDto);
            this.ufs.initForm(true);
        });
    }

    update() {
        this.ufs.f.markAllAsTouched();

        if (!this.ufs.f.valid) {
            return;
        }

        this.didSubmit = true;
        this.showError = false;

        this.adminService.updateUser(this.userId, this.ufs.getDto()).subscribe({
            next: userDto => {
                this.ufs.setDto(userDto);
                this.modal.close();
            },
            error: error => {
                this.didSubmit = false;
                console.error(error);
                this.showError = true;
            }
        });
    }
}
