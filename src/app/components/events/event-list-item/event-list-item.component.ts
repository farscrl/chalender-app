import { Component, Input, ChangeDetectionStrategy, input } from '@angular/core';
import { EventLookup } from '../../../shared/data/event';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-event-list-item',
    templateUrl: './event-list-item.component.html',
    styleUrls: ['./event-list-item.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, TranslatePipe]
})
export class EventListItemComponent {
    @Input()
    public event?: EventLookup;

    public readonly isFirst = input(false);
}
