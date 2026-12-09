import { CanDeactivateFn } from '@angular/router';
import { NewEventComponent } from '../user-area/pages/new-event/new-event.component';

export function eventFormFilledGuard(): CanDeactivateFn<NewEventComponent> {
    // keep the user on the form while the preview modal is open (e.g. browser back button)
    return (component: NewEventComponent) => !component.isPreviewOpen;
}
