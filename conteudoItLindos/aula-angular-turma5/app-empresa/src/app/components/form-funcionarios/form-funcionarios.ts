import { Component, OnInit, signal, WritableSignal, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { FuncionarioService } from '../../services/funcionario-service';
import { DepartamentoService } from '../../services/departamento-service';
import { ValidacaoService, ValidationError } from '../../services/validacao-service';

import { TipoFuncionario } from '../../models/tipo-funcionario';
import { TipoDepartamento } from '../../models/tipo-departamento';

import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-form-funcionarios',
  imports: [FormsModule, CommonModule],
  templateUrl: './form-funcionarios.html',
  styleUrl: './form-funcionarios.scss',
})
export class FormFuncionarios implements OnInit{

  nome: string = '';
  cargo: string = '';
  salario: number = 0;
  departamentoId: string = '';
  idFuncionario: string | undefined;

  funcionarios: WritableSignal<TipoFuncionario[]> = signal([]);
  departamentos: WritableSignal<TipoDepartamento[]> = signal([]);
  erros: WritableSignal<ValidationError[]> = signal([]);
  avisos: WritableSignal<ValidationError[]> = signal([]);
  sucessos: WritableSignal<ValidationError[]> = signal([]);
  insucessos: WritableSignal<ValidationError[]> = signal([]);
  carregando: WritableSignal<boolean> = signal(false);

  constructor(
    private funcionarioService: FuncionarioService,
    private router: Router,
    private departamentoService: DepartamentoService,
    private route: ActivatedRoute,
    private changeDetectorRef: ChangeDetectorRef,
    private validacaoService: ValidacaoService
  ) {}


  ngOnInit(): void {
    this.carregaDepartamentos();
    const id =this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new'){
      this.idFuncionario = id;
      this.carregaFuncionarios(id);
    }
  }

  carregaDepartamentos(): void {
    this.departamentoService.getDepartamentos().subscribe({
      next: data => {
        console.log(data)
        this.departamentos.set(data);
      }, error: error => {
        console.log(error);
      }
    })
  }
  carregaFuncionarios(id: string): void {
      this.funcionarioService.getFuncionarioById(id).subscribe({
        next: data => {
          this.nome = data.nome;
          this.cargo = data.cargo;
          this.salario = data.salario;
          this.departamentoId = data.departamentoId;
          // Força a detecção de mudanças imediatamente
          this.changeDetectorRef.markForCheck();
        }, 
        error: error => {
          console.log(error);
        }
      });
    }

  salvafuncionario(id: string | undefined): void {
    
  }

  voltarParaLista(): void {
    this.router.navigate(['/lista-funcionarios']);
  }

  adicionaFuncionario(): void {
    this.limparMensagens();
    const validacoes = this.validacaoService.validarFormFuncionario(
      this.nome,
      this.cargo,
      this.salario,
      this.departamentoId
    );

    const errosCriticos = this.validacaoService.obterErrosCriticos(validacoes);
    const avisos = this.validacaoService.obterAvisos(validacoes);

    this.erros.set(errosCriticos);
    this.avisos.set(avisos);

    if (errosCriticos.length > 0) {
      console.warn('Validações falharam:', errosCriticos);
      return;
    }

    this.carregando.set(true);

    let objFuncionario: TipoFuncionario = {
      nome: this.nome,
      cargo: this.cargo,
      salario: this.salario,
      departamentoId: this.departamentoId
    }
    this.funcionarioService.postFuncionario(objFuncionario).subscribe({
      next: data => {
        console.log('Funcionário criado:', data);
        this.carregando.set(false);
        this.sucessos.set([
          this.validacaoService.criarMensagemSucesso('✅ Funcionário cadastrado com sucesso!')
        ]);
        setTimeout(() => {
          this.router.navigate(['/lista-funcionarios']);
        }, 1500);
      }, error: error => {
        console.log('Erro ao criar funcionário:', error);
        this.carregando.set(false);
        this.insucessos.set([
          this.validacaoService.criarMensagemInsucesso('❌ Erro ao salvar funcionário. Tente novamente.')
        ]);
      }
    });
  }

  editaFuncionario(id: string): void {
    this.limparMensagens();
    const validacoes = this.validacaoService.validarFormFuncionario(
      this.nome,
      this.cargo,
      this.salario,
      this.departamentoId
    );

    const errosCriticos = this.validacaoService.obterErrosCriticos(validacoes);
    const avisos = this.validacaoService.obterAvisos(validacoes);

    this.erros.set(errosCriticos);
    this.avisos.set(avisos);

    if (errosCriticos.length > 0) {
      console.warn('Validações falharam:', errosCriticos);
      return;
    }

    this.carregando.set(true);

    let objFuncionario: TipoFuncionario = {
      nome: this.nome,
      cargo: this.cargo,
      salario: this.salario,
      departamentoId: this.departamentoId
    }
    this.funcionarioService.putFuncionario(id, objFuncionario).subscribe({
      next: data => {
        console.log('Funcionário atualizado:', data);
        this.carregando.set(false);
        this.sucessos.set([
          this.validacaoService.criarMensagemSucesso('✅ Funcionário atualizado com sucesso!')
        ]);
        setTimeout(() => {
          this.router.navigate(['/lista-funcionarios']);
        }, 1500);
      }, error: error => {
        console.log('Erro ao atualizar funcionário:', error);
        this.carregando.set(false);
        this.insucessos.set([
          this.validacaoService.criarMensagemInsucesso('❌ Erro ao atualizar funcionário. Tente novamente.')
        ]);
      }
    });
  }

  limparMensagens(): void {
    this.erros.set([]);
    this.avisos.set([]);
    this.sucessos.set([]);
    this.insucessos.set([]);
  }
}
