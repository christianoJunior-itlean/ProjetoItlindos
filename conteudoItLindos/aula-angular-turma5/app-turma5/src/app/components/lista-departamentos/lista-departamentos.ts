import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DepartamentoService } from '../../services/departamento-service';
import { TipoDepartamento } from '../../models/tipo-departamento';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-lista-departamentos',
  imports: [FormsModule],
  templateUrl: './lista-departamentos.html',
  styleUrl: './lista-departamentos.scss',
})
export class ListaDepartamentos {

  nomeCategoria: string = '';

  constructor( private apiDpto: DepartamentoService ){}

  criarDepartamento(): void{
    this.nomeCategoria = '';

    let objParaEnviar: TipoDepartamento = {
      departamento: this.nomeCategoria
    }
    this.apiDpto.postCriarDepartamento(objParaEnviar).subscribe({
      next: itemCriado => {
        console.log(itemCriado)
        Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: 'Departamento criado com sucesso!',
          confirmButtonColor: '#27ae60',
          timer: 2000,
          showConfirmButton: true
        });
      },
      error: error => {
        console.log(error)
        Swal.fire({
          icon: 'error',
          title: 'Erro!',
          text: 'Erro ao criar o departamento. Tente novamente.',
          confirmButtonColor: '#e74c3c'
        });
      }
    })

  }

}
