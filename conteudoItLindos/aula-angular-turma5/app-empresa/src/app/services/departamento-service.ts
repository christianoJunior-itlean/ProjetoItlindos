import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { TipoDepartamento } from '../models/tipo-departamento';

@Injectable({
  providedIn: 'root',
})
export class DepartamentoService {
  
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/departamentos';
  
  getDepartamentos(): Observable<TipoDepartamento[]> {
    return this.http.get<TipoDepartamento[]>(this.baseUrl);
  }

  getDepartamentoById(id: string): Observable<TipoDepartamento> {
    return this.http.get<TipoDepartamento>(`${this.baseUrl}/${id}`);
  }

  postDepartamento(novoDepartamento: TipoDepartamento): Observable<TipoDepartamento> {
    return this.http.post<TipoDepartamento>(this.baseUrl, novoDepartamento, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  putDepartamento(id: string, departamentoAtualizado: TipoDepartamento): Observable<TipoDepartamento> {
    return this.http.put<TipoDepartamento>(`${this.baseUrl}/${id}`, departamentoAtualizado, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  deleteDepartamento(id: string): Observable<TipoDepartamento> {
    return this.http.delete<TipoDepartamento>(`${this.baseUrl}/${id}`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }
}

