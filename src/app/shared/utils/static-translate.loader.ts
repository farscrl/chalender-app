import { Observable, of } from 'rxjs';
import { TranslateLoader, TranslationObject } from '@ngx-translate/core';
import rm from '../../../assets/i18n/rm.json';

/**
 * Provides the translations from the bundled JSON file, on the server and in the browser.
 * There is only one language (rm), so no HTTP request and no TransferState are needed,
 * and translations are available synchronously (no flicker after hydration).
 */
export class StaticTranslateLoader implements TranslateLoader {
    getTranslation(): Observable<TranslationObject> {
        return of(rm);
    }
}
