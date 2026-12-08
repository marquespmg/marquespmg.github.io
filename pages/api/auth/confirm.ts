// pages/api/auth/confirm.ts
import { type EmailOtpType } from '@supabase/supabase-js'
import type { NextApiRequest, NextApiResponse } from 'next'
// Ajuste o caminho de importação de acordo com a localização do seu cliente Supabase
import { createClient } from '@supabase/supabase-js'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { token_hash, type } = req.query

  if (token_hash && type) {
    // Se você usa SSR e precisa manter a sessão, recomenda-se usar createServerClient de @supabase/ssr
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const { error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash: token_hash as string,
    })

    if (!error) {
      // Verificação bem-sucedida, redirecionar para a sua página de confirmação, com parâmetro de sucesso
      res.redirect(303, '/confirmar-email?status=success')
      return
    }
  }

  // Falha na verificação, redirecionar com parâmetro de erro
  res.redirect(303, '/confirmar-email?status=error')
}