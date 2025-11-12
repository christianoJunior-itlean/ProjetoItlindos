import { Component, OnInit, signal, WritableSignal } from '@angular/core';

import { FuncionarioService } from '../../services/funcionario-service';
import { DepartamentoService } from '../../services/departamento-service';

import { TipoFuncionario } from '../../models/tipo-funcionario';
import { TipoDepartamento } from '../../models/tipo-departamento';

// Para utilizar o pipe Currency
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lista-funcionarios',
  imports: [CommonModule],
  templateUrl: './lista-funcionarios.html',
  styleUrl: './lista-funcionarios.scss',
})
export class ListaFuncionarios implements OnInit {

  funcionarios: WritableSignal<TipoFuncionario[]> = signal([]);
  departamentos: WritableSignal<TipoDepartamento[]> = signal([]);

  constructor(
    private funcionarioService: FuncionarioService,
    private departamentoService: DepartamentoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.listaFuncionarios();
    this.carregaDepartamentos();
  }

  listaFuncionarios(): void {
    this.funcionarioService.getFuncionarios().subscribe({
      next: data => {
        console.log(data);
        this.funcionarios.set(data);
      }, error: error => {
        console.log(error);
      }
    })
  }

  carregaDepartamentos(): void {
    this.departamentoService.getDepartamentos().subscribe({
      next: data => {
        console.log(data);
        this.departamentos.set(data);
      }, error: error => {
        console.log(error);
      }
    })
  }

  buscaNomeDepartamento(id: string): string {
    let nomeDepartamento = this.departamentos().find(d => d.id == id)
    if (nomeDepartamento) {
      return nomeDepartamento.nome;
    }else {
      return ''
    }
  }

  wayToForm(): void {
    this.router.navigate(['/form-funcionarios/new']);
  }

  wayToFormEdit(id: string | undefined): void {
    this.router.navigate(['/form-funcionarios', id]);
  }

  deletarFuncionario(id: string | undefined): void {
    if (!id) {
      console.log('ID do funcionário não encontrado');
      return;
    }

    if (confirm('Tem certeza que deseja deletar este funcionário?')) {
      this.funcionarioService.deleteFuncionario(id).subscribe({
        next: () => {
          console.log('Funcionário deletado com sucesso');
          this.listaFuncionarios();
        }, error: error => {
          console.log(error);
        }
      })
    }
  }
}