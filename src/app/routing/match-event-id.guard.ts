import {CanMatchFn, Route, UrlSegment} from '@angular/router';

// ids are MongoDB ObjectIds: exactly 24 hex characters
const OBJECT_ID_PATTERN = /^[0-9a-f]{24}$/i;

export const canMatchEventId: CanMatchFn = (route: Route, segments: UrlSegment[]) => {
    const id = segments[0]?.path;
    if (!id) {
        return false;
    }
    return OBJECT_ID_PATTERN.test(id);
}
