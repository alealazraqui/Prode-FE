import { HomeConfetti } from '../components/HomeConfetti'
import { HomeErrorState } from '../components/HomeErrorState'
import { HomeLayout } from '../components/HomeLayout'
import { HomeSidebar } from '../components/HomeSidebar'
import { useCurrentUser } from '@/features/user/hooks/useCurrentUser'

export function HomePage() {
  const { data: user, isError, isSuccess, refetch, isFetching } = useCurrentUser()

  if (isError) {
    return (
      <HomeLayout>
        <HomeErrorState isRetrying={isFetching} onRetry={() => refetch()} />
      </HomeLayout>
    )
  }

  if (!isSuccess || !user) {
    return (
      <HomeLayout>
        <main className="min-h-svh" aria-busy="true" aria-label="Cargando inicio" />
      </HomeLayout>
    )
  }

  return (
    <HomeLayout sidebar={<HomeSidebar user={user} />} confetti={<HomeConfetti />}>
      <main className="min-h-svh" aria-label={`Inicio — ${user.alias}`} />
    </HomeLayout>
  )
}
