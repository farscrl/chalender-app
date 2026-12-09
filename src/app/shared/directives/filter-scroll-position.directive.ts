import { Directive, ElementRef, HostBinding, HostListener, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({ selector: '[appFilterScrollPosition]' })
export class FilterScrollPositionDirective implements OnInit {
    private el = inject(ElementRef);
    private platformId = inject(PLATFORM_ID);

    @HostBinding('style.maxHeight') heightStyle?: string;

    ngOnInit() {
        if (isPlatformBrowser(this.platformId)) {
            this._checkScroll();
        }
    }

    // registered and removed by Angular together with the directive
    @HostListener('window:scroll')
    protected onWindowScroll() {
        this._checkScroll();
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
