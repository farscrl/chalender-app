import { TestBed } from '@angular/core/testing';
import { UrlUtil, websiteUrl } from './url.util';
import { IframeService } from '../../services/iframe.service';
import { EventFilter } from '../data/event';
import { NoticeBoardFilter } from '../data/notices';

describe('UrlUtil', () => {
    let urlUtil: UrlUtil;
    let iframeService: IframeService;

    beforeEach(() => {
        urlUtil = TestBed.inject(UrlUtil);
        iframeService = TestBed.inject(IframeService);
    });

    describe('calculateUrl()', () => {
        it('only contains the view for an empty filter', () => {
            const url = urlUtil.calculateUrl(new EventFilter(), 'cards');

            expect({ ...url }).toEqual({ view: 'cards' });
        });

        it('writes all event filter values as URL params', () => {
            const filter = new EventFilter();
            filter.regions = [1, 4];
            filter.genres = [2, 3, 7];
            filter.startDate = '2026-12-24';
            filter.searchTerm = 'concert';

            const url = urlUtil.calculateUrl(filter, 'list');

            expect({ ...url }).toEqual({
                regions: '1,4',
                genres: '2,3,7',
                startDate: '2026-12-24',
                searchTerm: 'concert',
                view: 'list',
            });
        });

        it('ignores regions and start date for notice board filters', () => {
            const filter = new NoticeBoardFilter();
            filter.genres = [5];
            filter.searchTerm = 'flat';

            const url = urlUtil.calculateUrl(filter, 'cards');

            expect({ ...url }).toEqual({ genres: '5', searchTerm: 'flat', view: 'cards' });
        });

        it('keeps the iframe settings, so embeds stay configured while filtering', () => {
            iframeService.setIsIframe();
            iframeService.enableAddButton();
            iframeService.enableTopNavigation();
            iframeService.disableSearch();
            iframeService.disableViewSelection();

            const url = urlUtil.calculateUrl(new EventFilter(), 'cards');

            expect({ ...url }).toEqual({
                iframe: true,
                showAddButton: true,
                showTopNavigation: true,
                showSearch: false,
                showViewSelection: false,
                view: 'cards',
            });
        });
    });

    describe('truncateString()', () => {
        it('keeps strings up to the given length', () => {
            expect(urlUtil.truncateString('Chalender', 9)).toBe('Chalender');
        });

        it('shortens longer strings to the given length, including the ellipsis', () => {
            const result = urlUtil.truncateString('Chalender Rumantsch', 10);

            expect(result).toBe('Chalender…');
            expect(result.length).toBe(10);
        });
    });
});

describe('websiteUrl()', () => {
    it('keeps absolute http and https URLs', () => {
        expect(websiteUrl('https://www.rtr.ch/news')).toBe('https://www.rtr.ch/news');
        expect(websiteUrl('HTTP://rtr.ch')).toBe('HTTP://rtr.ch');
    });

    it('adds a scheme to links entered without one', () => {
        expect(websiteUrl('www.crasg.ch')).toBe('http://www.crasg.ch');
        expect(websiteUrl('  rtr.ch/path  ')).toBe('http://rtr.ch/path');
    });

    it('returns undefined for missing, empty or unparseable links', () => {
        expect(websiteUrl(undefined)).toBeUndefined();
        expect(websiteUrl(null)).toBeUndefined();
        expect(websiteUrl('')).toBeUndefined();
        expect(websiteUrl('   ')).toBeUndefined();
        expect(websiteUrl('not a url')).toBeUndefined();
    });
});
