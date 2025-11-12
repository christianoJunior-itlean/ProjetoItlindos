import { Injectable } from '@angular/core';

export interface ValidationError {
  field: string;
  message: string;
  type: 'error' | 'warning' | 'success' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ValidacaoService {

  /**
   * Valida um nome (deve ter pelo menos 2 palavras e mínimo 3 caracteres cada)
   */
  validarNome(nome: string): ValidationError | null {
    if (!nome || nome.trim() === '') {
      return {
        field: 'nome',
        message: 'O nome é obrigatório',
        type: 'error'
      };
    }

    const nomesTrim = nome.trim();
    const palavras = nomesTrim.split(/\s+/);

    if (palavras.length < 2) {
      return {
        field: 'nome',
        message: 'O nome deve conter pelo menos 2 palavras (ex: João Silva)',
        type: 'error'
      };
    }

    for (const palavra of palavras) {
      if (palavra.length < 3) {
        return {
          field: 'nome',
          message: 'Cada palavra do nome deve ter pelo menos 3 caracteres',
          type: 'error'
        };
      }
    }

    return null;
  }

  /**
   * Valida um cargo (não vazio, mínimo 3 caracteres)
   */
  validarCargo(cargo: string): ValidationError | null {
    if (!cargo || cargo.trim() === '') {
      return {
        field: 'cargo',
        message: 'O cargo é obrigatório',
        type: 'error'
      };
    }

    if (cargo.trim().length < 3) {
      return {
        field: 'cargo',
        message: 'O cargo deve ter pelo menos 3 caracteres',
        type: 'error'
      };
    }

    return null;
  }

  /**
   * Valida um salário (deve ser número positivo)
   */
  validarSalario(salario: number): ValidationError | null {
    if (salario === null || salario === undefined || salario === 0) {
      return {
        field: 'salario',
        message: 'O salário é obrigatório e deve ser maior que zero',
        type: 'error'
      };
    }

    if (typeof salario !== 'number' || isNaN(salario)) {
      return {
        field: 'salario',
        message: 'O salário deve ser um número válido',
        type: 'error'
      };
    }

    if (salario < 0) {
      return {
        field: 'salario',
        message: 'O salário não pode ser negativo',
        type: 'error'
      };
    }

    if (salario < 1000) {
      return {
        field: 'salario',
        message: 'O salário mínimo deve ser R$ 1.000,00',
        type: 'warning'
      };
    }

    return null;
  }

  /**
   * Valida um departamento (não pode estar vazio) - para o campo de seleção
   */
  validarSelectDepartamento(departamentoId: string): ValidationError | null {
    if (!departamentoId || departamentoId.trim() === '') {
      return {
        field: 'departamento',
        message: 'O departamento é obrigatório',
        type: 'error'
      };
    }

    return null;
  }

  /**
   * Valida um nome de departamento
   */
  validarNomeDepartamento(nome: string): ValidationError | null {
    if (!nome || nome.trim() === '') {
      return {
        field: 'nome',
        message: 'O nome do departamento é obrigatório',
        type: 'error'
      };
    }

    if (nome.trim().length < 3) {
      return {
        field: 'nome',
        message: 'O nome do departamento deve ter pelo menos 3 caracteres',
        type: 'error'
      };
    }

    if (nome.length > 100) {
      return {
        field: 'nome',
        message: 'O nome do departamento não pode ter mais de 100 caracteres',
        type: 'error'
      };
    }

    return null;
  }

  /**
   * Valida um local de departamento
   */
  validarLocalDepartamento(local: string): ValidationError | null {
    if (!local || local.trim() === '') {
      return {
        field: 'local',
        message: 'O local do departamento é obrigatório',
        type: 'error'
      };
    }

    if (local.trim().length < 3) {
      return {
        field: 'local',
        message: 'O local do departamento deve ter pelo menos 3 caracteres',
        type: 'error'
      };
    }

    if (local.length > 150) {
      return {
        field: 'local',
        message: 'O local do departamento não pode ter mais de 150 caracteres',
        type: 'error'
      };
    }

    return null;
  }

  /**
   * Valida todos os campos de um funcionário
   */
  validarFormFuncionario(nome: string, cargo: string, salario: number, departamentoId: string): ValidationError[] {
    const erros: ValidationError[] = [];

    const erroNome = this.validarNome(nome);
    if (erroNome) erros.push(erroNome);

    const erroCargo = this.validarCargo(cargo);
    if (erroCargo) erros.push(erroCargo);

    const erroSalario = this.validarSalario(salario);
    if (erroSalario) erros.push(erroSalario);

    const erroDepartamento = this.validarSelectDepartamento(departamentoId);
    if (erroDepartamento) erros.push(erroDepartamento);

    return erros;
  }

  /**
   * Valida todos os campos de um departamento
   */
  validarFormDepartamento(nome: string, local: string): ValidationError[] {
    const erros: ValidationError[] = [];

    const erroNome = this.validarNomeDepartamento(nome);
    if (erroNome) erros.push(erroNome);

    const erroLocal = this.validarLocalDepartamento(local);
    if (erroLocal) erros.push(erroLocal);

    return erros;
  }

  /**
   * Filtra apenas erros críticos (type: 'error')
   */
  obterErrosCriticos(validacoes: ValidationError[]): ValidationError[] {
    return validacoes.filter(v => v.type === 'error');
  }

  /**
   * Filtra avisos (type: 'warning')
   */
  obterAvisos(validacoes: ValidationError[]): ValidationError[] {
    return validacoes.filter(v => v.type === 'warning');
  }

  /**
   * Cria uma mensagem de sucesso
   */
  criarMensagemSucesso(mensagem: string): ValidationError {
    return {
      field: 'sucesso',
      message: mensagem,
      type: 'success'
    };
  }

  /**
   * Cria uma mensagem de insucesso/erro geral
   */
  criarMensagemInsucesso(mensagem: string): ValidationError {
    return {
      field: 'erro',
      message: mensagem,
      type: 'error'
    };
  }

  /**
   * Cria uma mensagem de informação
   */
  criarMensagemInfo(mensagem: string): ValidationError {
    return {
      field: 'info',
      message: mensagem,
      type: 'info'
    };
  }
}
