import { Component, OnInit, signal, WritableSignal, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { DepartamentoService } from '../../services/departamento-service';
import { ValidacaoService, ValidationError } from '../../services/validacao-service';
import { TipoDepartamento } from '../../models/tipo-departamento';

@Component({
  selector: 'app-form-departamentos',
  imports: [FormsModule, CommonModule],
  templateUrl: './form-departamentos.html',
  styleUrl: './form-departamentos.scss',
})
export class FormDepartamentos implements OnInit {

  nome: string = '';
  local: string = '';
  idDepartamento: string | undefined;

  erros: WritableSignal<ValidationError[]> = signal([]);
  avisos: WritableSignal<ValidationError[]> = signal([]);
  sucessos: WritableSignal<ValidationError[]> = signal([]);
  insucessos: WritableSignal<ValidationError[]> = signal([]);
  carregando: WritableSignal<boolean> = signal(false);

  constructor(
    private departamentoService: DepartamentoService,
    private router: Router,
    private route: ActivatedRoute,
    private changeDetectorRef: ChangeDetectorRef,
    private validacaoService: ValidacaoService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    console.log('ID recebido na rota:', id);
    if (id && id !== 'new') {
      this.idDepartamento = id;
      console.log('Carregando departamento com ID:', id);
      this.carregaDepartamento(id);
    }
  }

  carregaDepartamento(id: string): void {
    console.log('Chamando getDepartamentoById com ID:', id);
    this.departamentoService.getDepartamentoById(id).subscribe({
      next: data => {
        console.log('Dados recebidos:', data);
        this.nome = data.nome;
        this.local = data.local;
        // Força a detecção de mudanças imediatamente
        this.changeDetectorRef.markForCheck();
      },
      error: error => {
        console.log('Erro ao carregar departamento:', error);
      }
    });
  }

  voltarParaLista(): void {
    this.router.navigate(['/lista-departamentos']);
  }

  adicionaDepartamento(): void {
    this.limparMensagens();
    const validacoes = this.validacaoService.validarFormDepartamento(
      this.nome,
      this.local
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

    let objDepartamento: TipoDepartamento = {
      nome: this.nome,
      local: this.local
    }
    this.departamentoService.postDepartamento(objDepartamento).subscribe({
      next: data => {
        console.log('Departamento criado:', data);
        this.carregando.set(false);
        this.sucessos.set([
          this.validacaoService.criarMensagemSucesso('✅ Departamento cadastrado com sucesso!')
        ]);
        setTimeout(() => {
          this.router.navigate(['/lista-departamentos']);
        }, 1500);
      }, error: error => {
        console.log('Erro ao criar departamento:', error);
        this.carregando.set(false);
        this.insucessos.set([
          this.validacaoService.criarMensagemInsucesso('❌ Erro ao salvar departamento. Tente novamente.')
        ]);
      }
    });
  }

  editaDepartamento(id: string): void {
    this.limparMensagens();
    const validacoes = this.validacaoService.validarFormDepartamento(
      this.nome,
      this.local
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

    let objDepartamento: TipoDepartamento = {
      nome: this.nome,
      local: this.local
    }
    this.departamentoService.putDepartamento(id, objDepartamento).subscribe({
      next: data => {
        console.log('Departamento atualizado:', data);
        this.carregando.set(false);
        this.sucessos.set([
          this.validacaoService.criarMensagemSucesso('✅ Departamento atualizado com sucesso!')
        ]);
        setTimeout(() => {
          this.router.navigate(['/lista-departamentos']);
        }, 1500);
      }, error: error => {
        console.log('Erro ao atualizar departamento:', error);
        this.carregando.set(false);
        this.insucessos.set([
          this.validacaoService.criarMensagemInsucesso('❌ Erro ao atualizar departamento. Tente novamente.')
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

