import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ContactFormComponent } from '../../../shared/components/forms/contact-form/contact-form.component';

@Component({
    selector: 'app-imprint',
    templateUrl: './imprint.component.html',
    styleUrls: ['./imprint.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ContactFormComponent]
})
export class ImprintComponent {

}
