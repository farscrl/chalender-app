import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormArray, FormControl, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { UserFormService } from '../../../../user-area/services/user-form.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-user',
    templateUrl: './user.component.html',
    styleUrls: ['./user.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, TranslatePipe]
})
export class UserComponent {
    ufs = inject(UserFormService);

    public roles = [
        {description: 'Utilisader', value: 'ROLE_USER'},
        {description: "Moderatur", value: 'ROLE_MODERATOR'},
        {description: "Administrator", value: 'ROLE_ADMIN'}
    ];

    onCheckChange(event: Event) {
        const formArray: FormArray = this.ufs.f.get('roles') as FormArray;
        const checkbox = event.target as HTMLInputElement;

        if (checkbox.checked) {
            formArray.push(new FormControl(checkbox.value));
        } else {
            formArray.controls.forEach((ctrl, idx) => {
                if (ctrl.value == checkbox.value) {
                    formArray.removeAt(idx);
                    return;
                }
            });
        }
    }

    containsValue(role: string) {
        const formArray: FormArray = this.ufs.f.get('roles') as FormArray;
        return !!formArray.controls.find(cont => cont.value === role);
    }

}
