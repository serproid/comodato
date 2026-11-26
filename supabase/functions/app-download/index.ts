import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response('Configuração do Supabase ausente.', {
      status: 500,
      headers: corsHeaders,
    })
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  })

  const { data, error } = await supabase
    .from('configuracoes')
    .select('app_source, app_download_url, app_file_path, app_file_name')
    .eq('id', 1)
    .maybeSingle()

  if (error) {
    return new Response('Falha ao consultar a configuração do aplicativo.', {
      status: 500,
      headers: corsHeaders,
    })
  }

  if (!data) {
    return new Response('Aplicativo não configurado.', { status: 404, headers: corsHeaders })
  }

  if (data.app_source === 'file' && data.app_file_path) {
    const { data: signed, error: signedError } = await supabase.storage
      .from('app-downloads')
      .createSignedUrl(data.app_file_path, 60 * 5, {
        download: data.app_file_name ?? true,
      })

    if (signedError || !signed?.signedUrl) {
      return new Response('Não foi possível gerar o link do APK.', {
        status: 500,
        headers: corsHeaders,
      })
    }

    return Response.redirect(signed.signedUrl, 302)
  }

  if (data.app_download_url) {
    return Response.redirect(data.app_download_url, 302)
  }

  return new Response('Aplicativo não configurado.', { status: 404, headers: corsHeaders })
})
