import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Calendar, Home, Menu, ScrollText, Settings, Swords, Trophy, X } from 'lucide-react'

import { cn } from '@/shared/lib/utils'

import { LogoutButton } from '@/features/auth/components/LogoutButton'
import type { CurrentUser } from '@/features/user/types/user.types'
import { getUserAvatar } from '@/features/user/utils/getUserAvatar'

import { ProfileSettingsModal } from './ProfileSettingsModal'

type HomeSidebarProps = {
  user: CurrentUser
}

const NAV_ITEMS = [
  { label: 'Inicio', to: '/', icon: Home },
  { label: 'Eliminatorias', to: '/knockout', icon: Swords },
  { label: 'Ranking', to: '/ranking', icon: Trophy },
  { label: 'Reglamento', to: '/reglamento', icon: ScrollText },
  { label: 'Reglamento 2da Ronda', to: '/reglamento-segunda-ronda', icon: ScrollText },
  { label: 'Calendario', to: '/calendar', icon: Calendar },
] as const

function SidebarBrand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      to="/calendar"
      onClick={onNavigate}
      aria-label="Ir al calendario"
      className="flex flex-col items-center gap-2 py-6 transition-opacity hover:opacity-90"
    >
      <h2
        className="text-3xl font-black tracking-[0.3em]"
        style={{
          background: 'linear-gradient(90deg, #22c55e 0%, #eab308 100%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          WebkitTextFillColor: 'transparent',
          filter: 'drop-shadow(0 0 8px rgba(34,197,94,0.3))',
        }}
      >
        LORTS
      </h2>
      <div className="flex w-full items-center gap-2 px-6">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-white/20" />
        <span aria-hidden className="text-sm">⚽</span>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent via-white/20 to-white/20" />
      </div>
    </Link>
  )
}

function UserCard({ user }: { user: CurrentUser }) {
  const avatar = getUserAvatar(user.username, user.alias)

  return (
    <div className="mx-3 mb-4 rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        {avatar.type === 'shield' ? (
          <img
            src={avatar.src}
            alt={`Escudo de ${user.alias}`}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-black"
            style={{ background: 'linear-gradient(135deg, #22c55e, #eab308)' }}
          >
            {avatar.letter}
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{user.alias}</p>
          <p className="text-xs text-muted-foreground">{user.username}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-lg bg-black/30 px-3 py-2">
        <span className="text-xs text-muted-foreground uppercase tracking-wide">Ranking</span>
        <span className="font-bold text-primary tabular-nums">#{user.rankingPosition}</span>
      </div>
    </div>
  )
}

function NavItem({
  label,
  to,
  icon: Icon,
  onClick,
}: {
  label: string
  to: string
  icon: typeof Calendar
  onClick?: () => void
}) {
  const location = useLocation()
  const isActive = location.pathname === to

  return (
    <li>
      <Link
        to={to}
        onClick={onClick}
        className={cn(
          'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
          isActive
            ? 'bg-gradient-to-r from-accent/20 to-primary/10 text-foreground shadow-[inset_0_0_0_1px_rgba(34,197,94,0.3)]'
            : 'text-muted-foreground hover:bg-white/5 hover:text-foreground',
        )}
      >
        <Icon
          size={16}
          className={cn(
            'shrink-0 transition-colors',
            isActive ? 'text-accent' : 'text-muted-foreground group-hover:text-accent',
          )}
        />
        {label}
        {isActive && (
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_6px_rgba(34,197,94,0.8)]" />
        )}
      </Link>
    </li>
  )
}

function SidebarContent({
  user,
  onClose,
  onOpenSettings,
}: {
  user: CurrentUser
  onClose?: () => void
  onOpenSettings: () => void
}) {
  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0a0a0a]/95 backdrop-blur-md">
      {/* Accent top bar */}
      <div
        className="h-[2px] w-full shrink-0"
        style={{ background: 'linear-gradient(90deg, #22c55e, #eab308)' }}
      />

      {/* Mobile close */}
      {onClose && (
        <div className="flex justify-end p-3 md:hidden">
          <button
            onClick={onClose}
            aria-label="Cerrar menú"
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <SidebarBrand onNavigate={onClose} />

      <UserCard user={user} />

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3" aria-label="Navegación principal">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
          Menú
        </p>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavItem key={item.to} {...item} onClick={onClose} />
          ))}
        </ul>
      </nav>

      {/* Settings & logout */}
      <div className="space-y-1 border-t border-white/5 p-3">
        <button
          type="button"
          aria-label="Editar usuario"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-white/5 hover:text-foreground"
          onClick={() => {
            onOpenSettings()
            onClose?.()
          }}
        >
          <Settings size={16} className="shrink-0" />
          Editar usuario
        </button>
        <LogoutButton />
      </div>
    </div>
  )
}

export function HomeSidebar({ user }: HomeSidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  return (
    <>
      <ProfileSettingsModal
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        user={user}
      />
      {/* Desktop: gradient border wrapper — sticky so footer is always visible */}
      <div
        className="sticky top-0 hidden h-svh w-[257px] shrink-0 md:block"
        style={{
          background: 'linear-gradient(180deg, rgba(34,197,94,0.4) 0%, rgba(234,179,8,0.15) 50%, rgba(255,255,255,0.05) 100%)',
          padding: '0 1px 0 0',
        }}
      >
        <aside className="flex h-full w-64 flex-col">
          <SidebarContent user={user} onOpenSettings={() => setIsSettingsOpen(true)} />
        </aside>
      </div>

      {/* Mobile: hamburger */}
      <button
        className="fixed left-4 top-4 z-40 rounded-lg p-2 text-foreground shadow-lg backdrop-blur-sm md:hidden"
        style={{ background: 'rgba(10,10,10,0.85)', border: '1px solid rgba(34,197,94,0.3)' }}
        onClick={() => setIsOpen(true)}
        aria-label="Abrir menú"
      >
        <Menu size={20} />
      </button>

      {/* Mobile: backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden
        />
      )}

      {/* Mobile: drawer */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 shadow-2xl transition-transform duration-300 md:hidden',
          'border-r',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        style={{ borderColor: 'rgba(34,197,94,0.3)' }}
        aria-label="Menú lateral"
      >
        <SidebarContent
          user={user}
          onClose={() => setIsOpen(false)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      </aside>
    </>
  )
}
