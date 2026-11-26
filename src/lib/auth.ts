/**
 * Autenticação de demonstração usada apenas quando o Supabase não está
 * configurado. Com VITE_SUPABASE_URL/ANON_KEY, o login real usa Supabase Auth.
 */
const STORAGE_KEY = 'comodato.auth'

export function isDemoAuthenticated() {
  return localStorage.getItem(STORAGE_KEY) === '1'
}

export function setDemoAuthenticated(value: boolean) {
  if (value) {
    localStorage.setItem(STORAGE_KEY, '1')
  } else {
    localStorage.removeItem(STORAGE_KEY)
  }
}
