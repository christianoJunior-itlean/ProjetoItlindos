import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PedidoVaga } from '../models/pedido-vaga';

@Injectable({
  providedIn: 'root',
})
export class VagasService {
  
  private http = inject(HttpClient)
  private readonly urlBase: string = 'http://localhost:3000/vagas/'

  getPedidosVagas(): Observable<PedidoVaga[]>{
    return this.http.get<PedidoVaga[]>(this.urlBase)
  }

  getPedidoVagaPorId(id: string):Observable<PedidoVaga>{
    return this.http.get<PedidoVaga>(this.urlBase + id)
  }

  criandoVaga(novoItem: PedidoVaga): Observable<PedidoVaga>{
        return this.http.post<PedidoVaga>(this.urlBase, novoItem, {
          headers: {
            'Content-Type': 'json-application'
          }
        })
    }
  
    deletandoVaga(id: string): Observable<PedidoVaga>{
      return this.http.delete<PedidoVaga>(this.urlBase + id, {
        headers: {
          'Content-Type': 'json-application'
        }
      })
    }

    editandoVaga(id: string, itemAtualizado: PedidoVaga): Observable<PedidoVaga>{
      return this.http.put<PedidoVaga>(this.urlBase + id, itemAtualizado, {
        headers: {
          'Content-Type' : 'json-application'
        }
      })
    }

}
