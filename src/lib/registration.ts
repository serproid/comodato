import { supabase } from '@/lib/supabase'

const CACHE_TTL_MS = 2 * 60 * 1000

const cache = new Map<string, { protocol: string | null; cachedAt: number }>()

const digits = (value: string) => value.replace(/\D/g, '')

/**
 * Verifica se o CNPJ já possui cadastro aprovado. Usa uma função RPC
 * `security definer` que devolve apenas o protocolo — o restante da tabela
 * continua protegido por RLS.
 */
export async function findApprovedRegistration(cnpj: string): Promise<{ protocol: string } | null> {
  if (!supabase) return null

  const normalized = digits(cnpj)
  if (normalized.length !== 14) return null

  const cached = cache.get(normalized)
  if (cached?.protocol && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return { protocol: cached.protocol }
  }

  const { data, error } = await supabase.rpc('consultar_cadastro_aprovado', {
    p_cnpj: normalized,
  })

  if (error) throw error

  const protocol = Array.isArray(data) && data.length > 0 ? (data[0]?.protocolo ?? null) : null

  if (protocol) {
    cache.set(normalized, { protocol, cachedAt: Date.now() })
  }

  return protocol ? { protocol } : null
}
