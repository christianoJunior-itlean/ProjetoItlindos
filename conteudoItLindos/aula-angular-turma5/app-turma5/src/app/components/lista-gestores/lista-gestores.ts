import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GestorService } from '../../services/gestor-service';
import { DepartamentoService } from '../../services/departamento-service';

import { TipoDepartamento } from '../../models/tipo-departamento';
import { TipoGestor } from '../../models/tipo-gestor';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-lista-gestores',
  imports: [FormsModule],
  templateUrl: './lista-gestores.html',
  styleUrl: './lista-gestores.scss',
})
export class ListaGestores implements OnInit {

  nomeGestor: string = '';
  emailGestor: string = '';
  cargoGestor: string = '';
  departamentoId: string = '';

  gestores: WritableSignal<TipoGestor[]> = signal([])
  dptos: WritableSignal<TipoDepartamento[]> = signal([])

  constructor(
    private apiGestor: GestorService,
    private apiDpto: DepartamentoService
  ){}

  ngOnInit(): void {
    this.carregaDepartamentos()
    this.carregaGestores()
  }

  carregaGestores(): void{
    this.nomeGestor = '';
    this.emailGestor = '';
    this.cargoGestor = '';
    this.departamentoId = '';

    this.apiGestor.getGestores().subscribe({
      next: respGestores => {
        this.gestores.set(respGestores)
      }, error: error => {
        console.log(error)
      }
    })
  }

  carregaDepartamentos(): void{
    this.apiDpto.getDepartamentos().subscribe({
      next: respDpto => {
        this.dptos.set(respDpto)
      }, error: error => {
        console.log(error)
      }
    })
  }

  buscaDpto(id: string): string{
    let dptoEncontrado = this.dptos().find( d => d.id === id)
    if(dptoEncontrado){
      return dptoEncontrado.departamento
    } else {
      return 'N/A'
    }
  }

  deletarGestor(id: string | undefined): void{
    if(!id){
      Swal.fire({
        icon: 'warning',
        title: 'Atenção!',
        text: 'ID do gestor não encontrado',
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
          this.apiGestor.deletandoGestor(id).subscribe({
            next: () => {
              Swal.fire({
                icon: 'success',
                title: 'Deletado!',
                text: 'Gestor deletado com sucesso!',
                confirmButtonColor: '#27ae60',
                timer: 2000,
                showConfirmButton: true
              });
              this.carregaGestores();
            },
            error: error => {
              console.log(error)
              Swal.fire({
                icon: 'error',
                title: 'Erro!',
                text: 'Erro ao deletar o gestor. Tente novamente.',
                confirmButtonColor: '#e74c3c'
              });
            }
          })
        }
      })
    }
  }

  criarGestor(): void{

    let objParaEnviar: TipoGestor = {
      nome: this.nomeGestor,
      email: this.emailGestor,
      cargo: this.cargoGestor,
      departamentoId: this.departamentoId
    }
    this.apiGestor.postCriarGestor(objParaEnviar).subscribe({
      next: itemCriado => {
        console.log(itemCriado)
        Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: 'Gestor criado com sucesso!',
          confirmButtonColor: '#27ae60',
          timer: 2000,
          showConfirmButton: true
        });
        this.carregaGestores();
      },
      error: error => {
        console.log(error)
        Swal.fire({
          icon: 'error',
          title: 'Erro!',
          text: 'Erro ao criar o gestor. Tente novamente.',
          confirmButtonColor: '#e74c3c'
        });
      }
    })
    
  }

}
