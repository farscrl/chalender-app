import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { NoticeBoardItemDto } from '../../../shared/data/notices';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-notice-card',
    templateUrl: './notice-card.component.html',
    styleUrls: ['./notice-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink]
})
export class NoticeCardComponent {

    readonly notice = input<NoticeBoardItemDto>();

    public readonly isFirst = input(false);

    get imgUrl() {
        const images = this.notice()?.images;
        if (!images || images.length < 1) {
            return '';
        }
        return images[0].url + '?width=400&aspect_ratio=100:101&crop_gravity=center&auto_optimize=medium';
    }
}
