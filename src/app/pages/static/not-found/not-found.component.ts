import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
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

    type = 'default';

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
