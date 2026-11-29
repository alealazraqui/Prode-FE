import { Button } from '@/shared/components/ui/button'

type HomeErrorStateProps = {
  onRetry: () => void
  isRetrying?: boolean
}

export function HomeErrorState({ onRetry, isRetrying = false }: HomeErrorStateProps) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="max-w-md text-lg font-medium text-foreground">
        No se pudo cargar la información del usuario.
      </p>
      <Button disabled={isRetrying} onClick={onRetry} type="button" variant="outline">
        {isRetrying ? 'Reintentando...' : 'Reintentar'}
      </Button>
    </div>
  )
}
