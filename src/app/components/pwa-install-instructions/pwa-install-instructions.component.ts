import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-pwa-install-instructions',
    templateUrl: './pwa-install-instructions.component.html',
    styleUrls: ['./pwa-install-instructions.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe]
})
export class PwaInstallInstructionsComponent {
    private modal = inject(NgbActiveModal);

    type?: 'instructions_ios' | 'instructions_android_firefox' | 'direct';

    close() {
        this.modal.close();
    }

    install() {
        this.modal.close('install');
    }
}
