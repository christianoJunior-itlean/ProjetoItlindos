import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { VagasService } from '../../services/vagas-service';
import { GestorService } from '../../services/gestor-service';

import { PedidoVaga } from '../../models/pedido-vaga';
import { TipoGestor } from '../../models/tipo-gestor';

// Para utilizar o Pipe de data
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-lista-vagas',
  imports: [CommonModule],
  templateUrl: './lista-vagas.html',
  styleUrl: './lista-vagas.scss',
})
export class ListaVagas implements OnInit {

  contador: WritableSignal<number> = signal(0);

  nomes: string[] = []

  pedidoVagas: WritableSignal<PedidoVaga[]> = signal([])
  gestores: WritableSignal<TipoGestor[]> = signal([])
  
  constructor(
    private vagasService: VagasService,
    private gestorService: GestorService,
    private route: ActivatedRoute,
    private router: Router
  ){}

  ngOnInit(): void {
    this.carregaGestores()
    this.carregarPedidos()
  }

  wayToForm(): void{
    this.router.navigate(['/form-vaga/new'])
  }

  wayToFormEdit(id: string | undefined): void{
    if(id){
      this.router.navigate(['/form-vaga', id])
    }
  }

  add():void {
    this.contador.update( valorAntigo => valorAntigo + 1)
  }

  carregarPedidos(): void{
    this.vagasService.getPedidosVagas().subscribe({
      next: data => {
        console.log(data)
        this.pedidoVagas.set(data)
      }, error: error => {
        console.log(error)
      }
    })
  }

  carregaGestores(): void{
    this.gestorService.getGestores().subscribe({
      next: respostaGestores => {
        this.gestores.set(respostaGestores)
      }, error: error => {
        console.log(error)
      }
    })
  }

  converteData(iso: string): string{
    let d = new Date(iso)
    return d.toLocaleDateString('pt-br')
  }

  voltaClasseStatus(status: string): string{
    switch(status){
      case 'Aprovado':
        return 'verde'
      case 'Pendente':
        return 'amarelo'
      case 'Reprovado':
        return 'vermelho'
      default:
        return ''
    }
  }

  buscaGestor(id: string): string{
    let gestorEncontrado = this.gestores().find( g => g.id == id)
    if(gestorEncontrado){
      return gestorEncontrado.nome
    } else {
      return 'N/A'
    }
  }

    deletarVaga(id: string | undefined): void{
    if(!id){
      Swal.fire({
        icon: 'warning',
        title: 'Atenção!',
        text: 'Vaga não encontrada',
        confirmButtonColor: '#f39c12'
      });
      return
    }else{
      Swal.fire({
        title: 'Tem certeza?',
        text: 'Você não poderá reverter isso!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#e74c3c',
        cancelButtonColor: '#95a5a6',
        confirmButtonText: 'Sim, deletar!',
        cancelButtonText: 'Cancelar'
      }).then((result) => {
        if (result.isConfirmed) {
          this.vagasService.deletandoVaga(id).subscribe({
            next: () => {
              Swal.fire({
                icon: 'success',
                title: 'Deletado!',
                text: 'Vaga deletada com sucesso!',
                confirmButtonColor: '#27ae60',
                timer: 2000,
                showConfirmButton: true
              });
              this.carregarPedidos();
            },
            error: error => {
              console.log(error)
              Swal.fire({
                icon: 'error',
                title: 'Erro!',
                text: 'Erro ao deletar a vaga. Tente novamente.',
                confirmButtonColor: '#e74c3c'
              });
            }
          })
        }
      })
    }
  }

}