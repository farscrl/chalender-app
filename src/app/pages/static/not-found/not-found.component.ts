import { Component, OnInit, ChangeDetectionStrategy, inject, RESPONSE_INIT } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-not-found',
    templateUrl: './not-found.component.html',
    styleUrls: ['./not-found.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe]
})
export class NotFoundComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private responseInit = inject(RESPONSE_INIT, { optional: true });

    type = 'default';

    constructor() {
        // server-side rendering: answer with a real 404 instead of 200 (null in the browser)
        if (this.responseInit) {
            this.responseInit.status = 404;
        }
    }

    ngOnInit() {
        this.type = this.route.snapshot.queryParamMap.get('type') ?? 'default';
    }

    redirect() {
        if (this.type === 'notice') {
            this.router.navigate(['/notices']);
        } else {
            this.router.navigate(['/']);
        }
    }
}
