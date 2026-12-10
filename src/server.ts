import {
    AngularNodeAppEngine,
    createNodeRequestHandler,
    isMainModule,
    writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine({
    // Set by Virtuozzo's load balancer in front of the container (client IP, original
    // protocol). X-Forwarded-Host is deliberately not trusted: it would control the host.
    trustProxyHeaders: ['x-forwarded-for', 'x-forwarded-proto'],
});

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Collapse repeated slashes in the path (e.g. "//", "/imprint//") with a permanent redirect.
 * Angular's server rendering rejects paths starting with "//" (they look like links to another
 * host) and the router doesn't match the others. Backslashes count as slashes, as in browsers,
 * so the redirect target always starts with a single "/" and stays on this site.
 */
app.use((req, res, next) => {
    const queryStart = req.originalUrl.indexOf('?');
    const path = queryStart === -1 ? req.originalUrl : req.originalUrl.slice(0, queryStart);
    if (!/[\\/]{2,}/.test(path)) {
        next();
        return;
    }
    const query = queryStart === -1 ? '' : req.originalUrl.slice(queryStart);
    res.redirect(301, path.replace(/[\\/]{2,}/g, '/') + query);
});

/**
 * Serve static files from /browser
 */
app.use(
    express.static(browserDistFolder, {
        maxAge: '1y',
        index: false,
        redirect: false,
    }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
    angularApp
        .handle(req)
        .then((response) =>
            response ? writeResponseToNodeResponse(response, res) : next(),
        )
        .catch(next);
});

/**
 * Start the server if this module is the main entry point.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url)) {
    const port = process.env['PORT'] || 4000;
    app.listen(port, (error) => {
        if (error) {
            throw error;
        }

        console.log(`Node Express server listening on http://localhost:${port}`);
    });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
