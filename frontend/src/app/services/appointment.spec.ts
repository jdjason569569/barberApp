import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { AppointmentService, CreateAppointmentDTO, AppointmentDTO } from './appointment';

describe('AppointmentService', () => {
  let service: AppointmentService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AppointmentService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AppointmentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should send POST request to create an appointment', () => {
    const dummyPayload: CreateAppointmentDTO = {
      userId: 'd3b07384-d113-4956-a5db-257a5814529f',
      barberId: '85f95f4e-28db-4efd-b94f-a49622d1001f',
      date: '2026-05-20T15:30:00.000Z'
    };

    const dummyResponse: AppointmentDTO = {
      id: 'e0a1789b-90f1-4db3-9821-482a178950fc',
      userId: 'd3b07384-d113-4956-a5db-257a5814529f',
      barberId: '85f95f4e-28db-4efd-b94f-a49622d1001f',
      date: '2026-05-20T15:30:00.000Z',
      status: 'CONFIRMED',
      createdAt: '2026-05-18T15:55:00.000Z'
    };

    service.createAppointment(dummyPayload).subscribe(res => {
      expect(res).toEqual(dummyResponse);
    });

    const req = httpMock.expectOne('http://localhost:3000/appointments');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dummyPayload);
    req.flush(dummyResponse);
  });

  it('should send GET request to retrieve all appointments', () => {
    const dummyAppointments: AppointmentDTO[] = [
      {
        id: 'e0a1789b-90f1-4db3-9821-482a178950fc',
        userId: 'd3b07384-d113-4956-a5db-257a5814529f',
        barberId: '85f95f4e-28db-4efd-b94f-a49622d1001f',
        date: '2026-05-20T15:30:00.000Z',
        status: 'CONFIRMED',
        createdAt: '2026-05-18T15:55:00.000Z'
      }
    ];

    service.getAppointments().subscribe(res => {
      expect(res.length).toBe(1);
      expect(res).toEqual(dummyAppointments);
    });

    const req = httpMock.expectOne('http://localhost:3000/appointments');
    expect(req.request.method).toBe('GET');
    req.flush(dummyAppointments);
  });
});
