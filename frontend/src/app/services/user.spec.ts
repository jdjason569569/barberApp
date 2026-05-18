import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { UserService, UserDTO } from './user';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UserService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch clients using role filter CLIENT', () => {
    const dummyClients: UserDTO[] = [
      { id: '1', name: 'Diego Torres', email: 'diego@test.com', role: 'CLIENT' }
    ];

    service.getClients().subscribe(clients => {
      expect(clients.length).toBe(1);
      expect(clients).toEqual(dummyClients);
    });

    const req = httpMock.expectOne('http://localhost:3000/users?role=CLIENT');
    expect(req.request.method).toBe('GET');
    req.flush(dummyClients);
  });

  it('should fetch barbers using role filter BARBER', () => {
    const dummyBarbers: UserDTO[] = [
      { id: '2', name: 'Juan Barber', email: 'juan@test.com', role: 'BARBER' }
    ];

    service.getBarbers().subscribe(barbers => {
      expect(barbers.length).toBe(1);
      expect(barbers).toEqual(dummyBarbers);
    });

    const req = httpMock.expectOne('http://localhost:3000/users?role=BARBER');
    expect(req.request.method).toBe('GET');
    req.flush(dummyBarbers);
  });

  it('should send POST request to create a user', () => {
    const dummyUser: UserDTO = {
      name: 'Sofia Castro',
      email: 'sofia@test.com',
      role: 'CLIENT'
    };

    const dummyResponse: UserDTO = {
      id: 'uuid-1234',
      name: 'Sofia Castro',
      email: 'sofia@test.com',
      role: 'CLIENT'
    };

    service.createUser(dummyUser).subscribe(res => {
      expect(res).toEqual(dummyResponse);
    });

    const req = httpMock.expectOne('http://localhost:3000/users');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dummyUser);
    req.flush(dummyResponse);
  });
});
