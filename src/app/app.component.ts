import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  add,
  arrowBack,
  checkmarkCircle,
  closeCircle,
  create,
  eyeOff,
  heart,
  image,
  list,
  location,
  logIn,
  logOut,
  paw,
  people,
  person,
  refresh,
  search,
  shieldCheckmark,
  trash,
  warning,
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
    addIcons({
      add,
      arrowBack,
      checkmarkCircle,
      closeCircle,
      create,
      eyeOff,
      heart,
      image,
      list,
      location,
      logIn,
      logOut,
      paw,
      people,
      person,
      refresh,
      search,
      shieldCheckmark,
      trash,
      warning,
    });
  }
}
