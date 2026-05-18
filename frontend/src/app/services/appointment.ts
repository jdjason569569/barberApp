import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserDTO } from './user';

export interface CreateAppointmentDTO {
  userId: string;
  barberId: string;
  date: string; // ISO-8601 string
}

export interface AppointmentDTO {
  id: string;
  userId: string;
  barberId: string;
  date: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
  user?: UserDTO;
  barber?: UserDTO;
}

@Injectable({
  providedIn: 'root',
})
export class AppointmentService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/appointments';

  createAppointment(appointment: CreateAppointmentDTO): Observable<AppointmentDTO> {
    return this.http.post<AppointmentDTO>(this.apiUrl, appointment);
  }

  getAppointments(): Observable<AppointmentDTO[]> {
    return this.http.get<AppointmentDTO[]>(this.apiUrl);
  }

  getAppointmentById(id: string): Observable<AppointmentDTO> {
    return this.http.get<AppointmentDTO>(`${this.apiUrl}/${id}`);
  }

  updateAppointment(id: string, appointment: Partial<CreateAppointmentDTO> & { status?: string }): Observable<AppointmentDTO> {
    return this.http.patch<AppointmentDTO>(`${this.apiUrl}/${id}`, appointment);
  }

  swapAppointments(id1: string, id2: string): Observable<[AppointmentDTO, AppointmentDTO]> {
    return this.http.post<[AppointmentDTO, AppointmentDTO]>(`${this.apiUrl}/swap`, { id1, id2 });
  }
}
