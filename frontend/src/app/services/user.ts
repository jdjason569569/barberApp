import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UserDTO {
  id?: string;
  name: string;
  email: string;
  role: 'CLIENT' | 'BARBER' | 'ADMIN';
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/users';

  getUsers(role?: 'CLIENT' | 'BARBER' | 'ADMIN'): Observable<UserDTO[]> {
    const url = role ? `${this.apiUrl}?role=${role}` : this.apiUrl;
    return this.http.get<UserDTO[]>(url);
  }

  getClients(): Observable<UserDTO[]> {
    return this.getUsers('CLIENT');
  }

  getBarbers(): Observable<UserDTO[]> {
    return this.getUsers('BARBER');
  }

  createUser(user: UserDTO): Observable<UserDTO> {
    return this.http.post<UserDTO>(this.apiUrl, user);
  }
}
