import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/**
 * As variáveis abaixo usam a chave pública `anon`, que é segura para o navegador.
 * Nunca exponha a `service_role` com prefixo VITE_.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export { supabaseUrl }

export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient<Database>(supabaseUrl, supabaseAnonKey) : null
