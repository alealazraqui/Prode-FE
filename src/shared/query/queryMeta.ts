export const BLOCKING_LOADER_QUERY_META = {
  blockingLoader: true,
} as const

export type BlockingLoaderQueryMeta = typeof BLOCKING_LOADER_QUERY_META

function isBlockingLoaderPending(meta: unknown, status: string): boolean {
  const loaderMeta = meta as BlockingLoaderQueryMeta | undefined
  return loaderMeta?.blockingLoader === true && status === 'pending'
}

export function isBlockingLoaderQuery(query: {
  meta?: unknown
  state: { status: string }
}): boolean {
  return isBlockingLoaderPending(query.meta, query.state.status)
}

export function isBlockingLoaderMutation(mutation: {
  meta?: unknown
  state: { status: string }
}): boolean {
  return isBlockingLoaderPending(mutation.meta, mutation.state.status)
}
