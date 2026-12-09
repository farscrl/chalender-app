import { Component, ElementRef, ChangeDetectionStrategy, inject, viewChild, AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { IframeService } from '../../../services/iframe.service';
import { FabPositionDirective } from '../../directives/fab-position.directive';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-new-notice-button',
    templateUrl: './new-notice-button.component.html',
    styleUrls: ['./new-notice-button.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FabPositionDirective, RouterLink, TranslatePipe]
})
export class NewNoticeButtonComponent implements OnInit, OnDestroy, AfterViewInit {
    private iframeService = inject(IframeService);

    readonly fab = viewChild<ElementRef>('fab');
    readonly button = viewChild<ElementRef>('button');

    public isInIframe = false;
    public enforceAddButton = false;

    private isIframeSubscription?: Subscription;
    private showAddButtonSubscription?: Subscription;

    ngOnInit() {
        this.isIframeSubscription = this.iframeService.getIsIframeObservable().subscribe((value) => {
            this.isInIframe = value;
        });
        this.showAddButtonSubscription = this.iframeService.getShowAddButtonObservable().subscribe((value) => {
            this.enforceAddButton = value;
        });
    }

    ngOnDestroy() {
        if (this.isIframeSubscription) {
            this.isIframeSubscription.unsubscribe();
        }
        if (this.showAddButtonSubscription) {
            this.showAddButtonSubscription.unsubscribe();
        }
    }

    ngAfterViewInit(): void {
        const button = this.button();
        if (button) {
            button.nativeElement.addEventListener('click', (e: MouseEvent) => {
                e.preventDefault();
                const fab = this.fab();
                if (fab) {
                    fab.nativeElement.classList.toggle('open');
                }
            });
        }
    }
}
