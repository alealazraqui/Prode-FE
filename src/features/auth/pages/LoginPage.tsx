import loginBackground from '@/assets/auth/login-background.png'

import { LoginForm } from '../components/LoginForm'

function LoginLogo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <h1 className="login-logo-text text-5xl font-black tracking-[0.35em] sm:text-6xl">
        LORTS
      </h1>
      <div className="flex w-full items-center gap-3">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-white/20" />
        <span aria-hidden className="text-lg">
          ⚽
        </span>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent via-white/20 to-white/20" />
      </div>
      <p className="text-lg font-medium tracking-wide text-foreground/90">Iniciar sesión</p>
    </div>
  )
}

export function LoginPage() {
  return (
    <main className="relative flex min-h-svh items-center justify-center p-4 sm:p-6">
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${loginBackground})` }}
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="login-card-shell rounded-2xl bg-gradient-to-r from-accent to-primary p-[1px] shadow-[0_0_48px_rgba(34,197,94,0.22)]">
          <div className="login-card-inner rounded-2xl px-6 py-8 sm:px-8 sm:py-10">
            <div className="mb-10">
              <LoginLogo />
            </div>
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  )
}
