import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { Router } from "@angular/router";
import { AuthenticationService } from '../../../shared/services/authentication.service';

@Component({
    selector: 'app-logout',
    templateUrl: './logout.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./logout.component.scss']
})
export class LogoutComponent {
    private authService = inject(AuthenticationService);
    private router = inject(Router);

    constructor() {
        this.authService.logout();
        this.router.navigate(['/']);
    }
}
