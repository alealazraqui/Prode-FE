import loginBackground from '@/assets/auth/login-background.png'
import { HomeSidebar } from '@/features/home/components/HomeSidebar'
import { useCurrentUser } from '@/features/user/hooks/useCurrentUser'

import { KnockoutRulesContent } from '../components/KnockoutRulesContent'
import { KnockoutRulesHeader } from '../components/KnockoutRulesHeader'

export function KnockoutRulesPage() {
  const { data: user } = useCurrentUser()
  const sidebar = user ? <HomeSidebar user={user} /> : undefined

  return (
    <div className="flex min-h-svh bg-[#0a0a0a]">
      {sidebar}
      <div className="relative flex min-h-svh min-w-0 flex-1 flex-col">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-60"
          style={{ backgroundImage: `url(${loginBackground})` }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10,10,10,0.15) 0%, rgba(10,10,10,0.35) 40%, rgba(10,10,10,0.52) 100%)',
          }}
        />

        <KnockoutRulesHeader />
        <main
          className="relative z-10 min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6"
          aria-label="Reglamento segunda ronda"
        >
          <KnockoutRulesContent />
        </main>
      </div>
    </div>
  )
}
