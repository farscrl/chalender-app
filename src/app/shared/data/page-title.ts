/** Default document title, same as in src/index.html. Restored when leaving pages that set their own title. */
export const DEFAULT_PAGE_TITLE = 'chalender.ch - chalender d’occurrenzas';

/** Title for pages about a single item, e.g. an event or a notice. */
export function itemPageTitle(itemTitle: string): string {
    return `${itemTitle} – chalender.ch`;
}

/** Absolute URL of the given router URL (without query and fragment), e.g. for og:url. */
export function absolutePageUrl(routerUrl: string, appUrl: string): string {
    return new URL(routerUrl.split(/[?#]/)[0], appUrl).href;
}
