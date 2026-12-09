import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { NoticesService } from '../../../shared/services/notices.service';
import { NoticeBoardItemDto } from '../../../shared/data/notices';
import { UrlUtil } from '../../../shared/utils/url.util';
import { BackButtonComponent } from '../../../components/back-button/back-button.component';
import { NoticeDetailsComponent } from '../../../components/notices/notice-details/notice-details.component';
import { environment } from '../../../../environments/environment';
import { absolutePageUrl, DEFAULT_PAGE_TITLE, itemPageTitle } from '../../../shared/data/page-title';

@Component({
    selector: 'app-notices-details',
    templateUrl: './notices-details.component.html',
    styleUrls: ['./notices-details.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BackButtonComponent, NoticeDetailsComponent]
})
export class NoticesDetailsComponent implements OnInit, OnDestroy {
    private noticesService = inject(NoticesService);
    private route = inject(ActivatedRoute);
    private meta = inject(Meta);
    private titleService = inject(Title);
    private router = inject(Router);
    private urlUtil = inject(UrlUtil);

    public notice?: NoticeBoardItemDto;
    private noticeId?: string;

    constructor() {
        this.route.params.subscribe(params => {
            this.noticeId = params['id'];
        });
    }

    ngOnInit() {
        if (!this.noticeId) {
            return;
        }

        this.noticesService.getNotice(this.noticeId).subscribe((notice: NoticeBoardItemDto) => {
            this.notice = notice;

            if (this.notice) {
                if (this.notice.title) {
                    this.titleService.setTitle(itemPageTitle(this.notice.title));
                }
                this.setMetaTags();
            }
        }, (error) => {
            if (error.status === 404) {
                console.warn('not found the notice with ID: ' + this.noticeId);
                this.router.navigate(['/not-found'], {
                    queryParams: {type: 'notice'},
                    skipLocationChange: true,
                });
            }
        });
    }

    ngOnDestroy() {
        this.titleService.setTitle(DEFAULT_PAGE_TITLE);
    }

    private setMetaTags() {
        this.meta.addTag({name: 'title', content: this.urlUtil.truncateString(this.notice!.title!, 90)});
        this.meta.updateTag({
            name: 'description',
            content: this.urlUtil.truncateString(this.notice!.description!, 300)
        });

        this.meta.addTag({property: 'og:title', content: this.urlUtil.truncateString(this.notice!.title!, 90)});
        this.meta.addTag({
            property: 'og:description',
            content: this.urlUtil.truncateString(this.notice!.description!, 300)
        });
        this.meta.addTag({property: 'og:type', content: 'website'});
        this.meta.addTag({property: 'og:url', content: absolutePageUrl(this.router.url, environment.appUrl)});
        this.meta.addTag({name: 'twitter:card', content: 'summary_large_image'});
        this.meta.addTag({name: 'twitter:title', content: this.urlUtil.truncateString(this.notice!.title!, 70)});
        this.meta.addTag({
            name: 'twitter:description',
            content: this.urlUtil.truncateString(this.notice!.description!, 200)
        });

        if (this.notice!.images?.length > 0) {
            this.meta.addTag({
                property: 'og:image',
                content: this.notice!.images[0]!.url + '?width=1200&height=630&crop_gravity=center&auto_optimize=medium'
            });
            this.meta.addTag({
                name: 'twitter:image',
                content: this.notice!.images[0]!.url + '?width=1200&height=630&crop_gravity=center&auto_optimize=medium'
            });
        }
    }
}
