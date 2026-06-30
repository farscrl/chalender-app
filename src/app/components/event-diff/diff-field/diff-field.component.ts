import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {Diff} from "diff-match-patch";

@Component({
    selector: 'app-diff-field',
    templateUrl: './diff-field.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./diff-field.component.scss']
})
export class DiffFieldComponent {

    @Input()
    diff: Diff[] = [];

    @Input()
    type: 'added' | 'removed' = 'added';
}
