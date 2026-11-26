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
  equipamentos_selecionados: string[]
  observacoes: string | null
  aceite_privacidade: boolean
  status: string
  origem: string
  search_text: string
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
  equipamentos_selecionados?: string[]
  observacoes?: string | null
  aceite_privacidade?: boolean
  status?: string
  origem?: string
  created_at?: string
  updated_at?: string
}

export type ConfiguracaoRow = {
  id: number
  app_source: 'url' | 'file'
  app_download_url: string | null
  app_file_path: string | null
  app_file_name: string | null
  updated_by: string | null
  created_at: string
  updated_at: string
}

export type ConfiguracaoInsert = {
  id?: number
  app_source?: 'url' | 'file'
  app_download_url?: string | null
  app_file_path?: string | null
  app_file_name?: string | null
  updated_by?: string | null
  created_at?: string
  updated_at?: string
}

export type ConfiguracaoUpdate = Partial<Omit<ConfiguracaoRow, 'id' | 'created_at' | 'updated_at'>>

export type Database = {
  public: {
    Tables: {
      solicitacoes: {
        Row: SolicitacaoRow
        Insert: SolicitacaoInsert
        Update: Partial<SolicitacaoInsert>
        Relationships: []
      }
      configuracoes: {
        Row: ConfiguracaoRow
        Insert: ConfiguracaoInsert
        Update: ConfiguracaoUpdate
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      consultar_cadastro_aprovado: {
        Args: { p_cnpj: string }
        Returns: { protocolo: string }[]
      }
      criar_solicitacao: {
        Args: { p_payload: Json }
        Returns: { protocolo: string; ja_existia: boolean }[]
      }
      solicitacoes_stats: {
        Args: Record<string, never>
        Returns: {
          total: number
          aprovados: number
          em_analise: number
          reprovados: number
          concluidos: number
          novos: number
          mensal: { mes: string; total: number }[]
        }
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
