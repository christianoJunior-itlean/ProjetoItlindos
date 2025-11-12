import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TipoFuncionario } from '../models/tipo-funcionario';

@Injectable({
  providedIn: 'root',
})
export class FuncionarioService {
  
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/funcionarios';

  getFuncionarios(): Observable<TipoFuncionario[]> {
    return this.http.get<TipoFuncionario[]>(this.baseUrl);
  }

  getFuncionarioById(id: string): Observable<TipoFuncionario> {
    return this.http.get<TipoFuncionario>(`${this.baseUrl}/${id}`);
  }

  postFuncionario(novoFuncionario: TipoFuncionario): Observable<TipoFuncionario> {
    return this.http.post<TipoFuncionario>(this.baseUrl, novoFuncionario, {
      headers : {
        'Content-Type' : 'application/json'
      }
    });
  }

  putFuncionario(id: string, funcionarioAtualizado: TipoFuncionario): Observable<TipoFuncionario> {
    return this.http.put<TipoFuncionario>(`${this.baseUrl}/${id}`, funcionarioAtualizado,{
      headers : {
        'Content-Type' : 'application/json'
      }
    });
  }

  deleteFuncionario(id: string): Observable<TipoFuncionario> {
    return this.http.delete<TipoFuncionario>(`${this.baseUrl}/${id}`,{
      headers : {
        'Content-Type' : 'application/json'
      }
    });
  }
}
