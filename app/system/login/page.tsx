import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { isSystemAuthenticated, systemBase, systemPath } from '@/lib/system/auth'
import { login } from '../actions'
import { Brand } from '../_components/ui'
import s from '../system.module.css'

export const metadata: Metadata = {
  title: 'Sign in — PawCraft System',
}

const ERROR_MESSAGES: Record<string, string> = {
  invalid: 'Wrong password.',
  unconfigured: 'ADMIN_PASSWORD is not set on the server: nobody can sign in.',
}

export default async function SystemLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  if (await isSystemAuthenticated()) redirect(systemPath(await systemBase(), '/'))

  const params = await searchParams
  const errorKey = Array.isArray(params.error) ? params.error[0] : params.error
  const error = errorKey ? ERROR_MESSAGES[errorKey] ?? 'Something went wrong.' : null

  return (
    <main className={s.loginPage}>
      <form action={login} className={s.loginCard}>
        <div className={s.brand}>
          <Brand />
        </div>
        <h1 className={s.loginTitle}>Sign in</h1>
        <label htmlFor="password" className={s.label}>
          Password · the same as the admin
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus className={s.input} />
        {error && (
          <p className={s.loginError} role="alert">
            {error}
          </p>
        )}
        <button type="submit" className={`${s.btn} ${s.btnPrimary}`}>
          Enter
        </button>
      </form>
    </main>
  )
}
