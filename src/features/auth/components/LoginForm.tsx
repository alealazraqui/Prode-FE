import { Eye, EyeOff, Lock, User } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

import { toast } from '@/shared/lib/toast'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'

import { AUTH_MESSAGES } from '../constants/auth.constants'
import { useLogin } from '../hooks/useLogin'

export function LoginForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const { mutate, isPending, error } = useLogin()

  useEffect(() => {
    if (error) {
      const errorMessage =
        error instanceof Error ? error.message : AUTH_MESSAGES.INVALID_CREDENTIALS
      toast.error(errorMessage)
    }
  }, [error])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutate({ username, password })
  }

  return (
    <form className="flex w-full flex-col gap-7" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label className="text-sm font-semibold text-accent" htmlFor="username">
          Usuario
        </Label>
        <div className="relative">
          <User
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            autoComplete="username"
            className="h-11 rounded-xl border-white/10 bg-black/40 pl-10 text-foreground placeholder:text-muted-foreground/70 transition-all duration-200 focus-visible:scale-[1.02] focus-visible:ring-2 focus-visible:ring-accent/50"
            id="username"
            name="username"
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Ingresa tu usuario"
            required
            value={username}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-semibold text-primary" htmlFor="password">
          Contraseña
        </Label>
        <div className="relative">
          <Lock
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            autoComplete="current-password"
            className="h-11 rounded-xl border-white/10 bg-black/40 pr-10 pl-10 text-foreground placeholder:text-muted-foreground/70 transition-all duration-200 focus-visible:scale-[1.02] focus-visible:ring-2 focus-visible:ring-primary/50"
            id="password"
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Ingresa tu contraseña"
            required
            type={showPassword ? 'text' : 'password'}
            value={password}
          />
          <button
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            onClick={() => setShowPassword((current) => !current)}
            type="button"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <Button
        aria-label="Iniciar sesión"
        className="h-12 w-full rounded-xl border-0 bg-gradient-to-r from-accent to-primary text-lg font-bold text-primary-foreground shadow-[0_8px_32px_rgba(34,197,94,0.25)] transition-opacity hover:opacity-90 disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? (
          <span className="inline-flex items-center gap-2">
            <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
            Cargando...
          </span>
        ) : (
          'Iniciar sesión'
        )}
      </Button>
    </form>
  )
}
