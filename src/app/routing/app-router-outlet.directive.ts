import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { ComponentRef, Directive } from '@angular/core';

export interface OnAttach {
    /**
     * A callback method that is invoked when the RouteReuseStrategy instructs
     * to re-attach a previously detached component / subtree
     */
    onAttach(activatedRoute: ActivatedRoute): void;
}

export interface OnDetach {
    /**
     * A callback method that is invoked when the RouteReuseStrategy instructs
     * to detach component / subtree
     */
    onDetach(): void;
}

function hasOnDetach(instance: unknown): instance is OnDetach {
    return typeof (instance as Partial<OnDetach> | null)?.onDetach === 'function';
}

function hasOnAttach(instance: unknown): instance is OnAttach {
    return typeof (instance as Partial<OnAttach> | null)?.onAttach === 'function';
}

@Directive({ selector: 'app-router-outlet' })
export class AppRouterOutletDirective extends RouterOutlet {

    override detach(): ComponentRef<unknown> {
        const instance = this.component;
        if (hasOnDetach(instance)) {
            instance.onDetach();
        }
        return super.detach();
    }

    override attach(ref: ComponentRef<unknown>, activatedRoute: ActivatedRoute): void {
        super.attach(ref, activatedRoute);
        if (hasOnAttach(ref.instance)) {
            ref.instance.onAttach(activatedRoute);
        }
    }
}
