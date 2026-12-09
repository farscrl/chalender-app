import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../../shared/services/authentication.service';

@Component({
    selector: 'app-notices',
    templateUrl: './notices.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./notices.component.scss']
})
export class NoticesComponent implements OnInit {
    private router = inject(Router);
    private authService = inject(AuthenticationService);

    ngOnInit() {
        if (this.authService.isLoggedIn()) {
            this.createNotice(true);
        }
    }

    login(): void {
        this.router.navigate(['/user/login'], {queryParams: {redirectTo: '/user/notice-form'}});
    }

    createNotice(replaceUrl: boolean = false): void {
        this.router.navigate(['/user/notice-form'], {replaceUrl: replaceUrl});
    }
}
