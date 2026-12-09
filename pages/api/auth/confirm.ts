// pages/api/auth/confirm.ts
import { type EmailOtpType } from '@supabase/supabase-js'
import type { NextApiRequest, NextApiResponse } from 'next'
import { createClient } from '@supabase/supabase-js'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // O link do e-mail é acessado pelo navegador, então é GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { token_hash, type, next } = req.query

  // Valida se os parâmetros obrigatórios existem e são strings
  if (!token_hash || typeof token_hash !== 'string' || !type || typeof type !== 'string') {
    // Redireciona para a página de erro apropriada
    const errorRedirect = type === 'recovery' ? '/redefinir-senha?status=error' : '/confirmar-email?status=error'
    return res.redirect(303, errorRedirect)
  }

  // Define para onde redirecionar em caso de sucesso, com base no tipo
  let successRedirect = '/confirmar-email?status=success'
  let errorRedirect = '/confirmar-email?status=error'

  if (type === 'recovery') {
    // Se for recuperação de senha, o destino padrão é a página de redefinição
    successRedirect = typeof next === 'string' ? next : '/redefinir-senha'
    errorRedirect = '/redefinir-senha?status=error'
  }

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const { error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash,
    })

    if (error) {
      console.error('Erro ao verificar OTP:', error.message)
      return res.redirect(303, errorRedirect)
    }

    // Sucesso: redireciona para a página correta
    return res.redirect(303, successRedirect)
  } catch (err) {
    console.error('Erro inesperado na confirmação:', err)
    return res.redirect(303, errorRedirect)
  }
}
