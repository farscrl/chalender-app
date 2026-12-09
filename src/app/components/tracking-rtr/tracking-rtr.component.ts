import { Component, ElementRef, PLATFORM_ID, Renderer2, ChangeDetectionStrategy, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
    selector: 'app-tracking-rtr',
    templateUrl: './tracking-rtr.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./tracking-rtr.component.scss']
})
export class TrackingRtrComponent {
    private readonly platformId = inject<Object>(PLATFORM_ID);
    private readonly renderer = inject(Renderer2);
    private readonly el = inject(ElementRef);

    constructor() {
        // BROWSER
        if (isPlatformBrowser(this.platformId)) {
            const script = this.renderer.createElement('script') as HTMLScriptElement;
            script.src = `/assets/tracking/tc_SRGGD_53.js`;
            script.async = true;
            this.renderer.appendChild(this.el.nativeElement, script);
        }
    }
}
