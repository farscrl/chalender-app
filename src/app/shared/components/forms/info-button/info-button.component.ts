import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgbPopover } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-info-button',
    templateUrl: './info-button.component.html',
    styleUrls: ['./info-button.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgbPopover]
})
export class InfoButtonComponent {

}
