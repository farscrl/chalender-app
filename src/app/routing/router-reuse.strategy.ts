import { ActivatedRouteSnapshot, DetachedRouteHandle, RouteReuseStrategy } from '@angular/router';

/**
 * Keeps list pages alive when navigating away, so going back restores them exactly
 * (filters, loaded results, scroll position) without reloading.
 *
 * - Routes opt in with `data: { reuseRouteKey: '<unique key>' }` (currently the events and notices lists).
 * - Leaving such a route detaches and stores its component; returning re-attaches it.
 * - The custom router outlet (`appRouterOutlet`, AppRouterOutletDirective) calls `onDetach()` / `onAttach()`
 *   on the component, e.g. to save/restore the scroll position.
 *
 * Note: detached components keep running (subscriptions etc.) while another page is shown.
 */
export class RouterReuseStrategy implements RouteReuseStrategy {
    private handlers: { [key: string]: DetachedRouteHandle } = {};

    shouldDetach(route: ActivatedRouteSnapshot): boolean {
        if (!route.routeConfig || route.routeConfig.loadChildren) {
            return false;
        }

        /** Whether this route should be reused or not */
        return !!(route.routeConfig.data && route.routeConfig.data['reuseRouteKey']);
    }

    store(route: ActivatedRouteSnapshot, handler: DetachedRouteHandle): void {
        const routeKey = this.getKey(route);
        if (handler && routeKey) {
            this.handlers[routeKey] = handler;
        }
    }

    shouldAttach(route: ActivatedRouteSnapshot): boolean {
        const routeKey = this.getKey(route);

        if (!routeKey) {
            return false;
        }

        const shouldAttach = !!this.handlers[routeKey];
        return shouldAttach;
    }

    retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle | null {
        const routeKey = this.getKey(route);

        if (!route.routeConfig || route.routeConfig.loadChildren || !routeKey) {
            return null;
        }

        return this.handlers[routeKey];
    }

    shouldReuseRoute(future: ActivatedRouteSnapshot, current: ActivatedRouteSnapshot): boolean {
        // Angular's default: keep the component when staying on the same route config
        return future.routeConfig === current.routeConfig;
    }

    /**
     * Returns the reuse key for the current route or null if none is set
     * @param route
     */
    private getKey(route: ActivatedRouteSnapshot): string | null {
        if (route.routeConfig && route.routeConfig.data) {
            return route.routeConfig.data['reuseRouteKey'];
        }
        return null;
    }
}
