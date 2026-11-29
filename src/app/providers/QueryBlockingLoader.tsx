import { useIsFetching, useIsMutating } from '@tanstack/react-query'

import { FootballSpinner } from '@/shared/components/loading/FootballSpinner'
import {
  isBlockingLoaderMutation,
  isBlockingLoaderQuery,
} from '@/shared/query/queryMeta'

function useBlockingLoaderActive(): boolean {
  const fetchingCount = useIsFetching({
    predicate: (query) => isBlockingLoaderQuery(query),
  })
  const mutatingCount = useIsMutating({
    predicate: (mutation) => isBlockingLoaderMutation(mutation),
  })

  return fetchingCount > 0 || mutatingCount > 0
}

export function QueryBlockingLoader() {
  const isActive = useBlockingLoaderActive()
  const pathname = window.location.pathname
  const isCalendar = pathname === '/calendar'
  const isKnockout = pathname === '/knockout'
  const mutatingCount = useIsMutating({
    predicate: (mutation) => isBlockingLoaderMutation(mutation),
  })

  // En el calendario y knockout suprimimos el spinner de fetch (cada página tiene su loader propio).
  // En ambos casos sí mostramos si hay una mutación activa.
  if (!isActive || ((isCalendar || isKnockout) && mutatingCount === 0)) {
    return null
  }

  return <FootballSpinner />
}
