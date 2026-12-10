import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { StaticDataService } from '../../../services/static-data.service';
import { Genre, Region } from '../../../data/static-data';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-iframe-code-generator',
    templateUrl: './iframe-code-generator.component.html',
    styleUrls: ['./iframe-code-generator.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule]
})
export class IframeCodeGeneratorComponent implements OnInit {
    private sanitizer = inject(DomSanitizer);
    private staticDataService = inject(StaticDataService);

    public url = '';
    /** Created once per URL change: a new object on every change detection would reload the preview iframe each time. */
    public previewUrl?: SafeResourceUrl;
    public code = '';

    public selectedRegions: number[] = [];
    public selectedGenres: number[] = [];
    public searchTerm = "";
    public showSearch = true;
    public showViewSelection = true;
    public selectedView: 'cards' | 'list' = 'cards';

    public regions: Region[] = [];
    public genres: Genre[] = [];

    ngOnInit() {
        this.calculateUrl();
        this.loadStaticData();
    }

    public calculateUrl(): void {
        const url = environment.appUrl;

        const params: string[] = [];
        params.push('iframe=true');
        params.push('view=' + this.selectedView);
        if (this.selectedRegions.length > 0) {
            params.push('regions=' + this.selectedRegions.join(','));
        }
        if (this.selectedGenres.length > 0) {
            params.push('genres=' + this.selectedGenres.join(','));
        }
        if (this.searchTerm != '') {
            params.push('searchTerm=' + encodeURI(this.searchTerm));
        }
        if (!this.showSearch) {
            params.push('showSearch=false');
        }

        if (!this.showViewSelection) {
            params.push('showViewSelection=false');
        }

        const newUrl = url + '?' + params.join('&');
        if (newUrl !== this.url) {
            this.url = newUrl;
            this.previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(newUrl);
        }
        this.code = `<script src="https://cdnjs.cloudflare.com/ajax/libs/iframe-resizer/4.3.9/iframeResizer.min.js"></script>
<iframe id="chalender-iframe" src="${this.url}" style="border: 1px solid #BBBFC2; width: 100%;"></iframe>
<script>
    iFrameResize({ log: false }, '#chalender-iframe')
</script>`
    }

    isRegionSelected(id: number) {
        return this.selectedRegions.includes(id);
    }

    toggleRegion(id: number) {
        if (this.selectedRegions.includes(id)) {
            const index = this.selectedRegions.indexOf(id);
            this.selectedRegions.splice(index, 1);
        } else {
            this.selectedRegions.push(id);
        }

        this.calculateUrl();
    }

    isGenreSelected(id: number) {
        return this.selectedGenres.includes(id);
    }

    toggleGenre(id: number) {
        if (this.selectedGenres.includes(id)) {
            const index = this.selectedGenres.indexOf(id);
            this.selectedGenres.splice(index, 1);
        } else {
            this.selectedGenres.push(id);
        }

        this.calculateUrl();
    }

    private loadStaticData() {
        this.staticDataService.getGenres().subscribe(genres => {
            if (!genres) {
                this.genres = [];
                return;
            }

            this.genres = genres;
        });

        this.staticDataService.getRegions().subscribe(regions => {
            if (!regions) {
                this.regions = [];
                return;
            }
            this.regions = regions;
        });

        this.calculateUrl();
    }
}
