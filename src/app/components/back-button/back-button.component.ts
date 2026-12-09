import { Component, Input, ChangeDetectionStrategy, inject } from '@angular/core';
import { NavigationService } from '../../services/navigation.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-back-button',
    templateUrl: './back-button.component.html',
    styleUrls: ['./back-button.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe]
})
export class BackButtonComponent {
    private navigationService = inject(NavigationService);

    @Input() backTo = '/';

    goBack() {
        this.navigationService.back(this.backTo);
    }
}
