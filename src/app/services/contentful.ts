import { Injectable } from '@angular/core';
import { createClient } from 'contentful';
import { from } from 'rxjs';
import { environment } from '../../environments/environment.development';


@Injectable({
  providedIn: 'root',
})
export class Contentful {
  
  constructor() { }

  private client = createClient({
    space: environment.spaceID,
    accessToken: environment.accessToken
  });

}
