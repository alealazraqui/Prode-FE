import { LogOut } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'

import { useLogout } from '../hooks/useLogout'

export function LogoutButton() {
  const { logout } = useLogout()

  return (
    <Button
      aria-label="Cerrar sesión"
      className="flex w-full items-center justify-start gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-white/5 hover:text-foreground"
      onClick={logout}
      type="button"
      variant="ghost"
    >
      <LogOut aria-hidden className="size-4 shrink-0" />
      Cerrar sesión
    </Button>
  )
}
