import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { NgbModal, NgbTooltip } from "@ng-bootstrap/ng-bootstrap";
import { AdminService } from '../../../shared/services/admin.service';
import { ChangeUserComponent } from '../../components/change-user/change-user.component';
import { UserDto, UserFilter } from '../../../shared/data/user';
import { FormsModule } from '@angular/forms';
import { RoleBadgeComponent } from '../../components/role-badge/role-badge.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-users',
    templateUrl: './users.component.html',
    styleUrls: ['./users.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, RoleBadgeComponent, NgbTooltip, PaginationComponent, TranslatePipe]
})
export class UsersComponent implements OnInit {
    private adminService = inject(AdminService);
    private modalService = inject(NgbModal);

    users: UserDto[] = [];
    total: number = 0;
    current: number = 0;

    private userFilter: UserFilter = new UserFilter();
    private page: number = 0;

    ngOnInit() {
        this.search();
    }

    updateSearchTerm(searchTerm: string) {
        this.userFilter.searchTerm = searchTerm;
        this.search();
    }

    goToPage(page: number) {
        this.page = page;
        this.search();
    }

    edit(user: UserDto) {
        const modalRef = this.modalService.open(ChangeUserComponent, {size: 'xl', centered: true});
        modalRef.componentInstance.userId = user.id;
        modalRef.closed.subscribe(() => {
            this.search();
        });
    }

    delete(user: UserDto) {
        this.adminService.deleteUser(user.id!).subscribe(() => {
            this.search();
        });
    }

    private search() {
        this.adminService.getUsers(this.userFilter, this.page, 20).subscribe(page => {
            this.users = page.content;
            this.total = page.totalPages;
            this.current = page.number;
        });
    }
}
