import {Pipe, PipeTransform} from '@angular/core';

@Pipe({ name: 'shortDomain' })
export class ShortDomainPipe implements PipeTransform {

    transform(url: string): string | undefined {
        if (url) {
            if (url.length > 3) {
                const host = url.match(/^(?:https?:\/\/)?(?:www\.)?([^:/\n?=]+)/im)?.[1];
                if (!host) {
                    return undefined;
                }
                // strip the first subdomain level, e.g. "blog.example.com" -> "example.com"
                const parent = host.match(/^[^.]+\.(.+\..+)$/);
                return parent ? parent[1] : host;
            }
            return url;
        }
        return url;
    }

}
