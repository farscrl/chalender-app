import dayjs from 'dayjs/esm';
import customParseFormat from 'dayjs/esm/plugin/customParseFormat';
import { rmLocale } from './day-js-locale';

// Configure dayjs once, before any use: every file imports dayjs from here, so the
// parse plugin (e.g. dayjs(date, 'DD-MM-YYYY')) and the Romansh locale (weekday and
// month names) are always set up. The ESM build lets the bundler optimize it.
dayjs.extend(customParseFormat);
dayjs.locale('rm', rmLocale);

export type { Dayjs } from 'dayjs/esm';
export default dayjs;
