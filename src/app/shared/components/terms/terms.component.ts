import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-terms',
    templateUrl: './terms.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./terms.component.scss']
})
export class TermsComponent {
    constructor(private modal: NgbActiveModal) {
    }

    close() {
        this.modal.close();
    }
}
