import { Component, ChangeDetectionStrategy, inject, viewChild, input } from '@angular/core';
import { NgbTooltip, NgbCarousel, NgbSlide } from '@ng-bootstrap/ng-bootstrap';
import { NoticeBoardItemDto } from '../../../shared/data/notices';
import { LinkyPipe } from '../../../shared/pipes/linky.pipe';
import { TranslatePipe } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { absolutePageUrl } from '../../../shared/data/page-title';

@Component({
    selector: 'app-notice-details',
    templateUrl: './notice-details.component.html',
    styleUrls: ['./notice-details.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgbCarousel, NgbSlide, NgbTooltip, LinkyPipe, TranslatePipe]
})
export class NoticeDetailsComponent {
    private router = inject(Router);

    readonly notice = input<NoticeBoardItemDto>();

    readonly copiedLinkTooltip = viewChild<NgbTooltip>('copiedLinkTooltip');

    getImgUrl(imageUrl: string) {
        return imageUrl + '?width=1200&auto_optimize=medium';
    }

    /** Canonical URL of this page for sharing: absolute, without query params (e.g. no iframe=true). */
    private shareUrl(): string {
        return absolutePageUrl(this.router.url, environment.appUrl);
    }

    shareOnFacebook() {
        const url = this.shareUrl();
        const text = this.notice()!.title!;
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&t=${encodeURIComponent(text)}`, '_blank');
    }

    shareOnWhatsapp() {
        const url = this.shareUrl();
        const text = this.getDescriptionText(url);
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }

    shareViaEmail() {
        const url = this.shareUrl();
        const subject = `[chalender.ch] ${this.notice()!.title}`;
        const body = this.getDescriptionText(url);
        window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, "_blank");
    }

    copyLink() {
        const url = this.shareUrl();
        navigator.clipboard.writeText(url);
        const copiedLinkTooltip = this.copiedLinkTooltip();
        if (copiedLinkTooltip) {
            copiedLinkTooltip.open();

            setTimeout(() => {
                this.copiedLinkTooltip()?.close();
            }, 3000);
        }
    }

    private getDescriptionText(url: string, includeLink = true): string {
        let returnValue = `${this.notice()!.title}`;

        if (includeLink) {
            returnValue += `
Detagls datti qua: ${url}`;
        }

        return returnValue;
    }
}
