/**
 * Placeholder de autenticação.
 *
 * Apenas marca o usuário como "logado" no localStorage para navegar pelo painel.
 * NÃO é segurança real — trocar por autenticação de verdade (API/JWT, Clerk,
 * Supabase Auth, etc.) antes de ir para produção.
 */
const STORAGE_KEY = 'comodato.auth'

export function isAuthenticated() {
  return localStorage.getItem(STORAGE_KEY) === '1'
}

export function signIn() {
  localStorage.setItem(STORAGE_KEY, '1')
}

export function signOut() {
  localStorage.removeItem(STORAGE_KEY)
}
