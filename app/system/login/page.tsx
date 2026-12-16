import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { isSystemAuthenticated, systemBase, systemPath } from '@/lib/system/auth'
import { login } from '../actions'
import { Brand } from '../_components/ui'
import s from '../system.module.css'

export const metadata: Metadata = {
  title: 'Connexion — Système PawCraft',
}

const ERROR_MESSAGES: Record<string, string> = {
  invalid: 'Mot de passe incorrect.',
  unconfigured: "ADMIN_PASSWORD n'est pas défini sur le serveur : personne ne peut se connecter.",
}

export default async function SystemLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  if (await isSystemAuthenticated()) redirect(systemPath(await systemBase(), '/'))

  const params = await searchParams
  const errorKey = Array.isArray(params.error) ? params.error[0] : params.error
  const error = errorKey ? ERROR_MESSAGES[errorKey] ?? 'Une erreur est survenue.' : null

  return (
    <main className={s.loginPage}>
      <form action={login} className={s.loginCard}>
        <div className={s.brand}>
          <Brand />
        </div>
        <h1 className={s.loginTitle}>Connexion</h1>
        <label htmlFor="password" className={s.label}>
          Mot de passe · le même que l&apos;admin
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus className={s.input} />
        {error && (
          <p className={s.loginError} role="alert">
            {error}
          </p>
        )}
        <button type="submit" className={`${s.btn} ${s.btnPrimary}`}>
          Entrer
        </button>
      </form>
    </main>
  )
}
