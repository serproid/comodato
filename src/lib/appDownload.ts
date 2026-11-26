import type { ConfiguracaoRow, ConfiguracaoUpdate } from '@/lib/database.types'
import { supabase, supabaseUrl } from '@/lib/supabase'

export const APP_BUCKET = 'app-downloads'

const APP_FUNCTION_URL = supabaseUrl ? `${supabaseUrl}/functions/v1/app-download` : null
const MAX_APK_BYTES = 100 * 1024 * 1024

export type AppDownloadInfo = {
  available: boolean
  href: string | null
  fileName: string | null
  source: 'url' | 'file' | null
}

function isHttpUrl(value: string) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function resolveAppDownload(row: ConfiguracaoRow | null): AppDownloadInfo {
  if (!row) {
    return { available: false, href: null, fileName: null, source: null }
  }

  if (row.app_source === 'file' && row.app_file_path) {
    return {
      available: Boolean(APP_FUNCTION_URL),
      href: APP_FUNCTION_URL,
      fileName: row.app_file_name,
      source: 'file',
    }
  }

  if (row.app_source === 'url' && row.app_download_url && isHttpUrl(row.app_download_url)) {
    return {
      available: true,
      href: row.app_download_url,
      fileName: null,
      source: 'url',
    }
  }

  return { available: false, href: null, fileName: null, source: row.app_source }
}

export async function fetchAppDownloadInfo(): Promise<AppDownloadInfo> {
  const row = await fetchAppSettings()
  return resolveAppDownload(row)
}

export async function fetchAppSettings(): Promise<ConfiguracaoRow | null> {
  if (!supabase) return null

  const { data, error } = await supabase.from('configuracoes').select('*').eq('id', 1).maybeSingle()

  if (error) throw error

  return data
}

export type SaveAppSettingsInput = {
  source: 'url' | 'file'
  url: string
  file?: File | null
  existing: ConfiguracaoRow | null
  userId?: string
}

export async function saveAppSettings({
  source,
  url,
  file,
  existing,
  userId,
}: SaveAppSettingsInput) {
  if (!supabase) {
    throw new Error('Supabase não configurado.')
  }

  if (source === 'url') {
    const trimmed = url.trim()

    if (!trimmed) {
      throw new Error('Informe a URL do aplicativo.')
    }

    if (!isHttpUrl(trimmed)) {
      throw new Error('Informe uma URL válida começando com http:// ou https://.')
    }
  }

  if (file) {
    if (!file.name.toLowerCase().endsWith('.apk')) {
      throw new Error('Envie um arquivo .apk.')
    }
    if (file.size > MAX_APK_BYTES) {
      throw new Error('O APK deve ter no máximo 100 MB.')
    }
  }

  const existingPath = existing?.app_file_path ?? null
  const existingName = existing?.app_file_name ?? null

  if (source === 'file' && !file && !existingPath) {
    throw new Error('Envie um arquivo APK ou escolha a opção de link externo.')
  }

  let newFileUploaded = false
  let filePath = existingPath
  let fileName = existingName

  if (source === 'file' && file) {
    filePath = `app-${Date.now()}.apk`
    fileName = file.name

    const { error: uploadError } = await supabase.storage.from(APP_BUCKET).upload(filePath, file, {
      contentType: 'application/vnd.android.package-archive',
      cacheControl: '3600',
      upsert: false,
    })

    if (uploadError) {
      throw new Error(`Falha no upload do APK: ${uploadError.message}`)
    }

    newFileUploaded = true
  }

  const update: ConfiguracaoUpdate =
    source === 'url'
      ? {
          app_source: 'url',
          app_download_url: url.trim(),
          updated_by: userId ?? null,
        }
      : {
          app_source: 'file',
          app_file_path: filePath,
          app_file_name: fileName,
          updated_by: userId ?? null,
        }

  const { error: updateError } = await supabase.from('configuracoes').update(update).eq('id', 1)

  if (updateError) {
    if (newFileUploaded && filePath) {
      await supabase.storage.from(APP_BUCKET).remove([filePath])
    }
    throw new Error(`Falha ao salvar a configuração: ${updateError.message}`)
  }

  if (newFileUploaded && filePath && existingPath && existingPath !== filePath) {
    await supabase.storage.from(APP_BUCKET).remove([existingPath])
  }
}
