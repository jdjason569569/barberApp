import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BookAppointment } from './book-appointment';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';

describe('BookAppointment', () => {
  let component: BookAppointment;
  let fixture: ComponentFixture<BookAppointment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookAppointment, ReactiveFormsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BookAppointment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form with default values', () => {
    expect(component.bookingForm).toBeDefined();
    expect(component.bookingForm.get('userId')?.value).toBe('');
    expect(component.bookingForm.get('barberId')?.value).toBe('');
    expect(component.bookingForm.get('time')?.value).toBe('');
    expect(component.bookingForm.get('date')?.value).toBeDefined(); // Debería tener la fecha de hoy por defecto
  });

  it('should mark form as invalid when empty', () => {
    expect(component.bookingForm.invalid).toBe(true);
  });

  it('should validate form fields correctly', () => {
    const userIdControl = component.bookingForm.get('userId');
    const barberIdControl = component.bookingForm.get('barberId');
    const timeControl = component.bookingForm.get('time');

    userIdControl?.setValue('');
    expect(userIdControl?.valid).toBe(false);

    userIdControl?.setValue('d3b07384-d113-4956-a5db-257a5814529f');
    expect(userIdControl?.valid).toBe(true);

    barberIdControl?.setValue('85f95f4e-28db-4efd-b94f-a49622d1001f');
    expect(barberIdControl?.valid).toBe(true);

    timeControl?.setValue('15:30');
    expect(timeControl?.valid).toBe(true);
  });
});
