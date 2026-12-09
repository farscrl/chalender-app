import { Directive, Input, output, input } from '@angular/core';

export type SortColumn = 'MODIFIED_DATE' | 'DATE' | 'USER' | 'TITLE' | 'STATE' | '';
export type SortDirection = 'ASC' | 'DESC' | '';
const rotate: { [key: string]: SortDirection } = {ASC: 'DESC', DESC: '', '': 'ASC'};

export interface SortEvent {
    column: SortColumn;
    direction: SortDirection;
}

@Directive({
    selector: 'th[sortable]',
    host: {
        '[class.asc]': 'direction === "ASC"',
        '[class.desc]': 'direction === "DESC"',
        '(click)': 'rotate()',
    }
})
export class SortableDirective {

    readonly sortable = input<SortColumn>('');
    @Input() direction: SortDirection = '';
    readonly sort = output<SortEvent>();

    rotate() {
        this.direction = rotate[this.direction];
        this.sort.emit({column: this.sortable(), direction: this.direction});
    }

}
