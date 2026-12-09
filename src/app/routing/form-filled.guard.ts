import { CanDeactivateFn } from '@angular/router';
import { NewEventComponent } from '../user-area/pages/new-event/new-event.component';

export function eventFormFilledGuard(): CanDeactivateFn<NewEventComponent> {
    return (component: NewEventComponent, route, state) => {
        if (component.isPreviewOpen) {
            return false;
        }

        return true;
    }
}
