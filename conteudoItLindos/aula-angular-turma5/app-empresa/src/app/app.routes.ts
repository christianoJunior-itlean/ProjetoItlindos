import { Routes } from '@angular/router';

import { ListaFuncionarios } from './components/lista-funcionarios/lista-funcionarios';
import { ListaDepartamentos } from './components/lista-departamentos/lista-departamentos';
import { FormFuncionarios } from './components/form-funcionarios/form-funcionarios';
import { FormDepartamentos } from './components/form-departamentos/form-departamentos';

export const routes: Routes = [
    {path: '', component: ListaFuncionarios},
    {path: 'lista-funcionarios', component: ListaFuncionarios},
    {path: 'lista-departamentos', component: ListaDepartamentos},
    {path: 'form-funcionarios/:id', component: FormFuncionarios},
    {path: 'form-departamentos/:id', component: FormDepartamentos}
];
