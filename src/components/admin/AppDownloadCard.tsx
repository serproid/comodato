import { CloudUpload, FileArchive, Link2, Loader2, Smartphone } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useAuth } from '@/app/authContext'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { fetchAppSettings, saveAppSettings } from '@/lib/appDownload'
import { cn } from '@/lib/cn'
import type { ConfiguracaoRow } from '@/lib/database.types'
import { isSupabaseConfigured } from '@/lib/supabase'

const MAX_APK_MB = 100

export function AppDownloadCard() {
  const { user } = useAuth()
  const [settings, setSettings] = useState<ConfiguracaoRow | null>(null)
  const [source, setSource] = useState<'url' | 'file'>('url')
  const [url, setUrl] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let active = true

    fetchAppSettings()
      .then((row) => {
        if (!active) return
        setSettings(row)
        if (row) {
          setSource(row.app_source)
          setUrl(row.app_download_url ?? '')
        }
      })
      .catch((loadError) => {
        if (!active) return
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Não foi possível carregar as configurações.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null
    setFile(selected)
    setError('')
    setMessage('')
  }

  async function handleSave() {
    setSaving(true)
    setMessage('')
    setError('')

    try {
      await saveAppSettings({
        source,
        url,
        file,
        existing: settings,
        userId: user?.id,
      })

      const updated = await fetchAppSettings()
      setSettings(updated)
      setFile(null)

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      setMessage('Configuração do aplicativo salva com sucesso.')
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Não foi possível salvar a configuração.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-start gap-3">
        <span className="bg-brand-50 text-brand-600 flex size-10 shrink-0 items-center justify-center rounded-xl">
          <Smartphone className="size-5" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Aplicativo oficial</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Define o destino do botão “Baixar o aplicativo oficial” na tela de cadastro aprovado.
            Pode ser um link (App Store, Play Store ou outro) ou um APK hospedado no Supabase.
          </p>
        </div>
      </div>

      {!isSupabaseConfigured ? (
        <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
          Conecte o Supabase (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`) para gerenciar o
          aplicativo pelo painel.
        </p>
      ) : null}

      {loading ? (
        <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="size-4 animate-spin" />
          Carregando configuração...
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setSource('url')}
              disabled={!isSupabaseConfigured}
              className={cn(
                'rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                source === 'url'
                  ? 'border-brand-600 bg-brand-50'
                  : 'border-slate-200 hover:bg-slate-50',
              )}
            >
              <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Link2 className="size-4" />
                Link externo
              </span>
              <span className="mt-1.5 block text-xs leading-relaxed text-slate-500">
                App Store, Play Store ou qualquer URL de download.
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSource('file')}
              disabled={!isSupabaseConfigured}
              className={cn(
                'rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                source === 'file'
                  ? 'border-brand-600 bg-brand-50'
                  : 'border-slate-200 hover:bg-slate-50',
              )}
            >
              <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <FileArchive className="size-4" />
                Arquivo APK
              </span>
              <span className="mt-1.5 block text-xs leading-relaxed text-slate-500">
                Upload no bucket privado, servido por URL assinada.
              </span>
            </button>
          </div>

          {source === 'url' ? (
            <div className="mt-5">
              <Field
                label="URL do aplicativo"
                type="url"
                placeholder="https://apps.apple.com/... ou https://play.google.com/..."
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                disabled={!isSupabaseConfigured}
              />
              <p className="mt-1.5 text-xs text-slate-500">
                O botão da tela de aprovação abre esse endereço diretamente.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                <label className="flex cursor-pointer items-center gap-3">
                  <CloudUpload className="size-5 shrink-0 text-slate-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-900">
                      {file ? file.name : 'Selecionar APK'}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      Arquivo .apk até {MAX_APK_MB} MB. Para iOS, use o link da App Store.
                    </span>
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".apk,application/vnd.android.package-archive"
                    onChange={handleFileChange}
                    disabled={!isSupabaseConfigured}
                    className="sr-only"
                  />
                  <span className="text-brand-700 shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-bold ring-1 ring-slate-300">
                    Escolher
                  </span>
                </label>
              </div>

              {settings?.app_file_name ? (
                <p className="text-xs text-slate-500">
                  Arquivo atual no bucket:{' '}
                  <span className="font-semibold text-slate-700">{settings.app_file_name}</span>
                  {file ? ' (será substituído ao salvar)' : ''}
                </p>
              ) : (
                <p className="text-xs text-slate-500">Nenhum APK enviado ainda.</p>
              )}
            </div>
          )}

          {message ? (
            <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              {message}
            </p>
          ) : null}

          {error ? (
            <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          ) : null}

          <div className="mt-5 flex justify-end">
            <Button
              type="button"
              onClick={() => void handleSave()}
              disabled={!isSupabaseConfigured || saving}
            >
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar aplicativo'
              )}
            </Button>
          </div>
        </>
      )}
    </Card>
  )
}
