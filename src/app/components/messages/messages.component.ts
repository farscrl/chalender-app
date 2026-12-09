import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { NotificationsService } from '../../shared/services/notifications.service';
import { NgbAlert } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-messages',
    templateUrl: './messages.component.html',
    styleUrls: ['./messages.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgbAlert]
})
export class MessagesComponent {
    notificationsService = inject(NotificationsService);
}
