import type { ReactNode } from 'react'

import { HomeBackground } from './HomeBackground'

type HomeLayoutProps = {
  children?: ReactNode
  sidebar?: ReactNode
  confetti?: ReactNode
}

export function HomeLayout({ children, sidebar, confetti }: HomeLayoutProps) {
  return (
    <div className="flex min-h-svh">
      {sidebar}
      <div className="relative min-h-svh min-w-0 flex-1">
        <HomeBackground />
        {confetti}
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  )
}
