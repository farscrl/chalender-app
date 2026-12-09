import { Directive, ElementRef, HostBinding, HostListener, OnDestroy, OnInit, PLATFORM_ID, inject, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({ selector: '[appFabPosition]' })
export class FabPositionDirective implements OnInit, OnDestroy {
    private el = inject(ElementRef);
    private platformId = inject(PLATFORM_ID);

    private observer?: MutationObserver;

    @HostBinding('style.bottom') setBottom?: string;
    readonly enabled = input(true, { alias: 'appFabPosition' });

    ngOnInit() {
        if (!this.enabled()) {
            return;
        }
        if (isPlatformBrowser(this.platformId)) {
            this.observer = new MutationObserver((mutationsList) => {
                if (mutationsList.some(mutation => mutation.type === 'childList')) {
                    this._checkScroll();
                }
            });
            this.observer.observe(document.body, {childList: true, subtree: true});

            this._checkScroll();
        }
    }

    ngOnDestroy() {
        this.observer?.disconnect();
    }

    // registered and removed by Angular together with the directive
    @HostListener('window:scroll')
    protected onWindowScroll() {
        if (this.enabled()) {
            this._checkScroll();
        }
    }

    private _checkScroll() {
        if (isPlatformBrowser(this.platformId)) {
            const width = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
            const diff = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;

            if (width < 768) {
                if (diff < 152) {
                    this.setBottom = (152 - diff + 20) + 'px';
                } else {
                    this.setBottom = undefined;
                }
            } else {
                if (diff < 97) {
                    this.setBottom = (97 - diff + 45) + 'px';
                } else {
                    this.setBottom = undefined;
                }
            }
        }
    }
}
