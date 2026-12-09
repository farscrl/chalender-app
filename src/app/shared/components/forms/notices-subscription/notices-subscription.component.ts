import { Component, ChangeDetectionStrategy, inject, output, input, OnInit } from '@angular/core';
import { EventsSubscription, NoticesSubscription } from '../../../data/subscription';
import { FormArray, FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NotificationsSubscriptionsService } from '../../../services/notifications-subscriptions.service';
import { InfoButtonComponent } from '../info-button/info-button.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-notices-subscription',
    templateUrl: './notices-subscription.component.html',
    styleUrls: ['./notices-subscription.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, InfoButtonComponent, TranslatePipe]
})
export class NoticesSubscriptionComponent implements OnInit {
    private subscriptionsService = inject(NotificationsSubscriptionsService);

    readonly subscription = input<NoticesSubscription>();
    readonly success = output<void>();
    readonly cancelled = output<void>();


    public f: FormGroup = new FormGroup({});

    ngOnInit(): void {
        this.initForm();
    }

    isFieldInvalid(fieldName: string) {
        return this.f.get(fieldName)!.invalid && (this.f.get(fieldName)!.dirty || this.f.get(fieldName)!.touched);
    }

    saveChanges() {
        this.f.markAllAsTouched();
        if (this.f.invalid) {
            return;
        }

        const subscriptionToSave = this.f.value as EventsSubscription;
        const subscription = this.subscription();
        subscriptionToSave.id = subscription?.id;

        if (subscription?.id && subscription.id !== 'xxx') {
            this.subscriptionsService.updateSubscription(subscriptionToSave).subscribe(() => {
                this.success.emit();
            });
        } else {
            this.subscriptionsService.createSubscription(subscriptionToSave).subscribe(() => {
                this.success.emit();
            });
        }
    }

    private initForm() {
        const subscription = this.subscription();
        const subscriptionValue = this.subscription();
        const subscriptionVal = this.subscription();
        const subscriptionInput = this.subscription();
        this.f = new FormGroup({
            name: new FormControl(subscription?.name ? subscription.name : 'Annunzias da chalender.ch', [Validators.required]),
            type: new FormControl(subscriptionValue?.type ? subscriptionValue.type : 'WEEKLY', [Validators.required]),
            genres: new FormArray([]),
            regions: new FormArray([]),
            searchTerm: new FormControl(subscriptionVal?.searchTerm ? subscriptionVal.searchTerm : ''),
            active: new FormControl(subscriptionInput ? subscriptionInput.active : true),
        });
    }
}
