export interface PedidoVaga {
    id?: string
    titulo: string
    motivo: string
    requisitos: string[]
    quantidade: number
    aprovacao: 'Pendente' | 'Aprovado' | 'Reprovado'
    gestorId: string
    dataSolicitacao: string
}
