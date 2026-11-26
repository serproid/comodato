export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type SolicitacaoRow = {
  id: string
  protocolo: string
  cnpj: string
  razao_social: string | null
  situacao_cadastral: string | null
  cep: string
  nome_fantasia: string
  endereco: string
  numero: string
  complemento: string | null
  bairro: string
  cidade: string
  estado: string
  email: string
  telefone: string
  whatsapp: string
  tipo_atendimento: string
  faixa_faturamento: string
  horario_funcionamento: string
  restricao_entrega: boolean
  equipamento_interesse: string
  observacoes: string | null
  aceite_privacidade: boolean
  turnstile_token: string | null
  status: string
  origem: string
  created_at: string
  updated_at: string
}

export type SolicitacaoInsert = {
  id?: string
  protocolo: string
  cnpj: string
  razao_social?: string | null
  situacao_cadastral?: string | null
  cep: string
  nome_fantasia: string
  endereco: string
  numero: string
  complemento?: string | null
  bairro: string
  cidade: string
  estado: string
  email: string
  telefone: string
  whatsapp: string
  tipo_atendimento: string
  faixa_faturamento: string
  horario_funcionamento: string
  restricao_entrega?: boolean
  equipamento_interesse: string
  observacoes?: string | null
  aceite_privacidade?: boolean
  turnstile_token?: string | null
  status?: string
  origem?: string
  created_at?: string
  updated_at?: string
}

export type Database = {
  public: {
    Tables: {
      solicitacoes: {
        Row: SolicitacaoRow
        Insert: SolicitacaoInsert
        Update: Partial<SolicitacaoInsert>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
