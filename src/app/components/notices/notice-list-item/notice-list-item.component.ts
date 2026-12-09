import { Component, ChangeDetectionStrategy, inject, input } from '@angular/core';
import { NoticeBoardItemDto } from '../../../shared/data/notices';
import { UrlUtil } from '../../../shared/utils/url.util';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-notice-list-item',
    templateUrl: './notice-list-item.component.html',
    styleUrls: ['./notice-list-item.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink]
})
export class NoticeListItemComponent {
    urlUtil = inject(UrlUtil);

    readonly notice = input<NoticeBoardItemDto>();

    public readonly isFirst = input(false);
}
