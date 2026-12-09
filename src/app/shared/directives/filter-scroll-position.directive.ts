import { Directive, ElementRef, HostBinding, OnDestroy, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({ selector: '[filterScrollPosition]' })
export class FilterScrollPositionDirective implements OnInit, OnDestroy {
    private el = inject(ElementRef);
    private platformId = inject(PLATFORM_ID);

    @HostBinding('style.maxHeight') heightStyle?: string;

    ngOnInit() {
        if (isPlatformBrowser(this.platformId)) {
            window.addEventListener('scroll', () => this._checkScroll());
            this._checkScroll();
        }
    }

    ngOnDestroy() {
        if (isPlatformBrowser(this.platformId)) {
            window.removeEventListener('scroll', () => this._checkScroll());
        }
    }

    private _checkScroll() {
        if (isPlatformBrowser(this.platformId)) {
            const {
                top: t,
            } = this.el.nativeElement.getBoundingClientRect();
            const {
                scrollX,
            } = window
            const topPos = t + scrollX
            const diff = 97 - topPos;

            if (diff > 0) {
                this.heightStyle = `calc(100vh - ${topPos}px)`
            } else {
                this.heightStyle = undefined;
            }
        }
    }
}
