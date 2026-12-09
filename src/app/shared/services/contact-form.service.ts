import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ContactForm } from '../data/contact-form';

@Injectable({
    providedIn: 'root'
})
export class ContactFormService {
    private httpClient = inject(HttpClient);

    private basePath = 'contact';

    public sendForm(contactForm: ContactForm): Observable<ContactForm> {
        const body: any = Object.assign({}, contactForm);
        return this.httpClient.post<ContactForm>(this.getUrl('contact-form'), body);
    }

    getUrl(type: string) {
        return environment.apiBasePath.concat(this.basePath.concat('/' + type));
    }
}
