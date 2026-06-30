import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Router } from "@angular/router";
import { AuthenticationService } from '../../../shared/services/authentication.service';

@Component({
    selector: 'app-logout',
    templateUrl: './logout.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./logout.component.scss']
})
export class LogoutComponent {

    constructor(private authService: AuthenticationService, private router: Router) {
        this.authService.logout();
        this.router.navigate(['/']);
    }
}
