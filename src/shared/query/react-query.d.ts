import '@tanstack/react-query'

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: {
      blockingLoader?: boolean
    }
    mutationMeta: {
      blockingLoader?: boolean
    }
  }
}
