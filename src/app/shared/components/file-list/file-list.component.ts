import { Component, ChangeDetectionStrategy, inject, input } from '@angular/core';
import { Document, Image } from '../../data/event';
import { CdkDragDrop, moveItemInArray, CdkDropList, CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { ImagesService } from '../../services/images.service';
import { DocumentsService } from '../../services/documents.service';

@Component({
    selector: 'app-file-list',
    templateUrl: './file-list.component.html',
    styleUrls: ['./file-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CdkDropList, CdkDrag, CdkDragHandle]
})
export class FileListComponent {
    private imagesService = inject(ImagesService);
    private documentsService = inject(DocumentsService);

    readonly files = input.required<Document[] | Image[]>();

    readonly isUploading = input(false);

    readonly type = input<'image' | 'document'>('image');

    reorderImages(event: CdkDragDrop<Document[] | Image[]>) {
        moveItemInArray(this.files(), event.previousIndex, event.currentIndex);
    }

    deleteFile(file: Document | Image) {
        if (this.type() === 'image') {
            this.imagesService.unlinkImage(file.id!).subscribe(img => {
                const idx = this.files().findIndex((obj) => obj.id === file.id);
                this.files().splice(idx, 1);
            });
        } else {
            this.documentsService.unlinkImage(file.id!).subscribe(img => {
                const idx = this.files().findIndex((obj) => obj.id === file.id);
                this.files().splice(idx, 1);
            });
        }

    }
}
