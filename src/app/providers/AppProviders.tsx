import type { ReactNode } from 'react'
import { Toaster } from 'sonner'

import { QueryBlockingLoader } from './QueryBlockingLoader'
import { QueryProvider } from './QueryProvider'

type AppProvidersProps = {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      {children}
      <QueryBlockingLoader />
      <Toaster
        position="bottom-right"
        expand
        richColors
        duration={3500}
        toastOptions={{
          classNames: {
            toast:
              'rounded-xl border-2 backdrop-blur-md shadow-2xl font-medium px-6 py-5 gap-4 min-w-[360px]',
            title: 'text-lg font-semibold',
            description: 'text-base opacity-90',
            error:
              'border-red-500/40 bg-red-950/95 text-white shadow-[0_8px_32px_rgba(239,68,68,0.35)]',
            success:
              'border-green-500/40 bg-green-950/95 text-white shadow-[0_8px_32px_rgba(34,197,94,0.35)]',
            warning:
              'border-yellow-500/40 bg-yellow-950/95 text-white shadow-[0_8px_32px_rgba(234,179,8,0.35)]',
            info: 'border-blue-500/40 bg-blue-950/95 text-white shadow-[0_8px_32px_rgba(59,130,246,0.35)]',
          },
        }}
      />
    </QueryProvider>
  )
}
