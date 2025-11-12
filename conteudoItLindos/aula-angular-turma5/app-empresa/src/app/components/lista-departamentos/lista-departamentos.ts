import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { DepartamentoService } from '../../services/departamento-service';
import { TipoDepartamento } from '../../models/tipo-departamento';

@Component({
  selector: 'app-lista-departamentos',
  imports: [CommonModule],
  templateUrl: './lista-departamentos.html',
  styleUrl: './lista-departamentos.scss',
})
export class ListaDepartamentos implements OnInit {

  departamentos: WritableSignal<TipoDepartamento[]> = signal([]);

  constructor(
    private departamentoService: DepartamentoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.listaDepartamentos();
  }

  listaDepartamentos(): void {
    this.departamentoService.getDepartamentos().subscribe({
      next: data => {
        console.log(data);
        this.departamentos.set(data);
      }, error: error => {
        console.log(error);
      }
    })
  }

  wayToForm(): void {
    this.router.navigate(['/form-departamentos/new']);
  }

  wayToFormEdit(id: string | undefined): void {
    this.router.navigate(['/form-departamentos', id]);
  }

  deletarDepartamento(id: string | undefined): void {
    if (!id) {
      console.log('ID do departamento não encontrado');
      return;
    }

    if (confirm('Tem certeza que deseja deletar este departamento?')) {
      this.departamentoService.deleteDepartamento(id).subscribe({
        next: () => {
          console.log('Departamento deletado com sucesso');
          this.listaDepartamentos();
        }, error: error => {
          console.log(error);
        }
      })
    }
  }
}

