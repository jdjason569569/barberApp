import { Component, signal } from '@angular/core';
import { BookAppointment } from './components/book-appointment/book-appointment';

@Component({
  selector: 'app-root',
  imports: [BookAppointment],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('frontend');
}
