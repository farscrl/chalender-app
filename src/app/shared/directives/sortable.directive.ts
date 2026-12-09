import { Directive, input, output, signal } from '@angular/core';

export type SortColumn = 'MODIFIED_DATE' | 'DATE' | 'USER' | 'TITLE' | 'STATE' | '';
export type SortDirection = 'ASC' | 'DESC' | '';
const rotate: { [key: string]: SortDirection } = {ASC: 'DESC', DESC: '', '': 'ASC'};

export interface SortEvent {
    column: SortColumn;
    direction: SortDirection;
}

@Directive({
    selector: 'th[appSortable]',
    host: {
        '[class.asc]': 'direction() === "ASC"',
        '[class.desc]': 'direction() === "DESC"',
        '(click)': 'rotate()',
    }
})
export class SortableDirective {

    readonly column = input<SortColumn>('', { alias: 'appSortable' });
    readonly direction = signal<SortDirection>('');
    readonly sort = output<SortEvent>();

    rotate() {
        this.direction.update(direction => rotate[direction]);
        this.sort.emit({column: this.column(), direction: this.direction()});
    }

}
