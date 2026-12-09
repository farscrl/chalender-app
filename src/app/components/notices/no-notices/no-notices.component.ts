import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { NoticesFilterService } from '../../../shared/services/notices-filter.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-no-notices',
    templateUrl: './no-notices.component.html',
    styleUrls: ['./no-notices.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe]
})
export class NoNoticesComponent {
    private noticesFilterService = inject(NoticesFilterService);

    resetFilters() {
        this.noticesFilterService.resetFilters();
    }
}
