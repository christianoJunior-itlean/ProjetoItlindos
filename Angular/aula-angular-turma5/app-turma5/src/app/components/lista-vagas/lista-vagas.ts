import { Component, WritableSignal, signal } from '@angular/core';

@Component({
  selector: 'app-lista-vagas',
  imports: [],
  templateUrl: './lista-vagas.html',
  styleUrl: './lista-vagas.scss',
})
export class ListaVagas {

  contador: WritableSignal<number> = signal(0);
  nomes: string[] = [];

  add():void {
    this.contador.update( v => v+1)
  }

}
