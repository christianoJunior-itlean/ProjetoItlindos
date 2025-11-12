import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { VagasService } from '../../services/vagas-service';
import { GestorService } from '../../services/gestor-service';

import { PedidoVaga } from '../../models/pedido-vaga';
import { TipoGestor } from '../../models/tipo-gestor';

import Swal from 'sweetalert2';

@Component({
  selector: 'app-form-vagas',
  imports: [FormsModule],
  templateUrl: './form-vagas.html',
  styleUrl: './form-vagas.scss',
})
export class FormVagas implements OnInit {

  tituloVaga: string = '';
  gestorVaga: string = '';
  quantidadeVaga: number = 1;
  motivoVaga: string = '';
  requisitosVaga: string = '';
  statusVaga: 'Pendente' | 'Aprovado' | 'Reprovado' = 'Pendente';
  dataSolicitacao: string = '';
  idVaga: string | null = null;

  gestores: WritableSignal<TipoGestor[]> = signal([])

  constructor(
    private apiVaga: VagasService,
    private gestorService: GestorService,
    private route: ActivatedRoute,
    private router: Router){}

  ngOnInit(): void{
    this.carregaGestores();
    const id = this.route.snapshot.paramMap.get('id');
    if(id && id !== 'new'){
      this.idVaga = id;
      this.carregarVaga(id);
    }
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

  carregarVaga(id: string): void{
    this.apiVaga.getPedidoVagaPorId(id).subscribe({
      next: vaga => {
        this.tituloVaga = vaga.titulo;
        this.gestorVaga = vaga.gestorId;
        this.quantidadeVaga = vaga.quantidade;
        this.motivoVaga = vaga.motivo;
        this.requisitosVaga = vaga.requisitos.join(', ');
        this.statusVaga = vaga.aprovacao;
        this.dataSolicitacao = vaga.dataSolicitacao;
      },
      error: error => {
        console.log(error)
      }
    })
  }

  salvarVaga(): void{
    const requisitosArray = this.requisitosVaga.split(',').map(r => r.trim()).filter(r => r.length > 0);
    
    let objParaEnviar: PedidoVaga = {
      titulo: this.tituloVaga,
      motivo: this.motivoVaga,
      requisitos: requisitosArray,
      quantidade: this.quantidadeVaga,
      aprovacao: this.idVaga ? this.statusVaga : 'Pendente',
      gestorId: this.gestorVaga,
      dataSolicitacao: this.idVaga ? this.dataSolicitacao : new Date().toISOString()
    }

    if(this.idVaga){
      // Editar vaga existente
      objParaEnviar.id = this.idVaga;
      this.apiVaga.editandoVaga(this.idVaga, objParaEnviar).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Sucesso!',
            text: 'Vaga atualizada com sucesso!',
            confirmButtonColor: '#27ae60',
            timer: 2000,
            showConfirmButton: true
          });
          this.router.navigate(['/']);
        },
        error: error => {
          console.log(error)
          Swal.fire({
            icon: 'error',
            title: 'Erro!',
            text: 'Erro ao atualizar a vaga. Tente novamente.',
            confirmButtonColor: '#e74c3c'
          });
        }
      })
    } else {
      // Criar nova vaga
      this.apiVaga.criandoVaga(objParaEnviar).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Sucesso!',
            text: 'Vaga criada com sucesso!',
            confirmButtonColor: '#27ae60',
            timer: 2000,
            showConfirmButton: true
          });
          this.router.navigate(['/']);
        },
        error: error => {
          console.log(error)
          Swal.fire({
            icon: 'error',
            title: 'Erro!',
            text: 'Erro ao criar a vaga. Tente novamente.',
            confirmButtonColor: '#e74c3c'
          });
        }
      })
    }
  }

}