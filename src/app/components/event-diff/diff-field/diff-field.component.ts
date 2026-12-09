import {Component, ChangeDetectionStrategy, input} from '@angular/core';
import {Diff} from "diff-match-patch";

@Component({
    selector: 'app-diff-field',
    templateUrl: './diff-field.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./diff-field.component.scss']
})
export class DiffFieldComponent {

    readonly diff = input<Diff[]>([]);

    readonly type = input<'added' | 'removed'>('added');
}
