import { createBrowserRouter } from 'react-router-dom'

import { ProtectedRoute, PublicRoute } from '@/features/auth/components/RouteGuards'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { CalendarPage } from '@/features/calendar/pages/CalendarPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { KnockoutPage } from '@/features/knockout/pages/KnockoutPage'
import { RankingPage } from '@/features/leaderboard/pages/RankingPage'
import { KnockoutRulesPage } from '@/features/rules/pages/KnockoutRulesPage'
import { RulesPage } from '@/features/rules/pages/RulesPage'

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <HomePage />,
      },
      {
        path: '/calendar',
        element: <CalendarPage />,
      },
      {
        path: '/knockout',
        element: <KnockoutPage />,
      },
      {
        path: '/ranking',
        element: <RankingPage />,
      },
      {
        path: '/reglamento',
        element: <RulesPage />,
      },
      {
        path: '/reglamento-segunda-ronda',
        element: <KnockoutRulesPage />,
      },
    ],
  },
])
