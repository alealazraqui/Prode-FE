# Arquitectura Frontend - Prode Mundial

## 1. Objetivo

El frontend será una aplicación React para jugar al Prode entre amigos durante el Mundial.

La aplicación será temporal: no está pensada como un producto de larga vida ni con mantenimiento evolutivo importante luego de finalizado el torneo. Por este motivo, la arquitectura debe priorizar:

- Velocidad de desarrollo.
- Bajo costo.
- Simplicidad.
- Facilidad para modificar pantallas y reglas rápidamente.
- Separación suficiente para mantener orden sin caer en sobreingeniería.

El frontend deberá poder desarrollarse inicialmente con datos mockeados, sin depender de que el backend esté terminado.

---

## 2. Stack propuesto

- React
- TypeScript
- Vite
- React Router
- TanStack Query / React Query
- Axios
- S3 + CloudFront para deploy estático

---

## 3. Deploy frontend

El frontend será una aplicación estática generada por Vite.

El build final se publicará en S3 y será servido mediante CloudFront.

Arquitectura de deploy:

```txt
Usuario
  ↓
CloudFront HTTPS
  ↓
S3 - React App
```

CloudFront proveerá una URL HTTPS propia, por ejemplo:

```txt
https://xxxxx.cloudfront.net
```

Inicialmente no será obligatorio usar dominio propio. Esto permite reducir costos y complejidad.

---

## 4. Criterio arquitectónico

La aplicación se organizará siguiendo una arquitectura orientada a features, cercana al enfoque de **Screaming Architecture**.

La estructura del proyecto debe permitir identificar rápidamente los módulos funcionales de la aplicación:

- Auth
- Partidos
- Predicciones
- Ranking
- Administración de resultados

Se evitará una organización basada únicamente en carpetas técnicas globales como:

```txt
components/
services/
hooks/
pages/
```

En su lugar, cada feature tendrá sus propias páginas, componentes, hooks, servicios, mocks y tipos.

---

## 5. Separación de responsabilidades

La aplicación debe separar claramente:

### 5.1 Páginas

Las páginas representan pantallas completas asociadas a rutas.

Responsabilidades:

- Componer la pantalla.
- Consumir custom hooks de la feature.
- Manejar estados generales de carga, error y vacío.
- No llamar directamente a Axios.
- No contener lógica HTTP.

---

### 5.2 Componentes

Los componentes renderizan UI.

Responsabilidades:

- Recibir datos por props.
- Renderizar información.
- Manejar estado local visual si es necesario.
- No conocer Axios.
- No conocer detalles de React Query.
- No ejecutar llamadas HTTP directamente.

---

### 5.3 Hooks de feature

Los hooks encapsulan React Query.

Responsabilidades:

- Definir `queryKey`.
- Definir `queryFn`.
- Usar `useQuery` o `useMutation`.
- Llamar a servicios de la feature.
- Exponer datos, loading, error y acciones a las páginas/componentes.

---

### 5.4 Servicios

Los servicios encapsulan el acceso a datos.

Responsabilidades:

- Encapsular llamadas HTTP reales con Axios.
- Permitir implementación mockeada durante el desarrollo inicial.
- Devolver datos tipados.
- No depender de React.
- No depender de React Query.
- No contener lógica visual.

---

### 5.5 Cliente HTTP

Axios se configurará en un cliente HTTP compartido.

Responsabilidades:

- Definir `baseURL`.
- Definir timeout.
- Agregar token si corresponde.
- Centralizar interceptores.
- Centralizar manejo básico de errores HTTP.

---

## 6. Flujo de datos

El flujo estándar para consultar datos será:

```txt
Page
  ↓
Feature Hook
  ↓
React Query
  ↓
Service
  ↓
Axios / Mock temporal
```

Ejemplo:

```txt
MatchesPage
  ↓
useMatches()
  ↓
useQuery()
  ↓
matchesService.getMatches()
  ↓
Mock temporal o httpClient.get('/matches')
```

---

## 7. Estructura de carpetas propuesta

```txt
src/
  app/
    App.tsx
    router.tsx

    providers/
      AppProviders.tsx
      QueryProvider.tsx

  shared/
    api/
      httpClient.ts
      apiError.ts

    components/
      Button/
      Card/
      LoadingState/
      ErrorState/
      EmptyState/
      PageContainer/

    types/

    utils/

  features/
    auth/
      pages/
        LoginPage.tsx

      components/
        LoginForm.tsx

      hooks/
        useLogin.ts
        useCurrentUser.ts

      services/
        authService.ts

      mocks/
        auth.mock.ts

      types/
        auth.types.ts

    matches/
      pages/
        MatchesPage.tsx

      components/
        MatchList.tsx
        MatchCard.tsx
        MatchStatusBadge.tsx

      hooks/
        useMatches.ts
        useMatch.ts

      services/
        matchesService.ts

      mocks/
        matches.mock.ts

      types/
        match.types.ts

    predictions/
      pages/
        PredictionsPage.tsx

      components/
        PredictionForm.tsx
        PredictionCard.tsx

      hooks/
        usePredictions.ts
        useSavePrediction.ts

      services/
        predictionsService.ts

      mocks/
        predictions.mock.ts

      types/
        prediction.types.ts

    leaderboard/
      pages/
        LeaderboardPage.tsx

      components/
        LeaderboardTable.tsx
        LeaderboardRow.tsx

      hooks/
        useLeaderboard.ts

      services/
        leaderboardService.ts

      mocks/
        leaderboard.mock.ts

      types/
        leaderboard.types.ts

    admin/
      pages/
        AdminResultsPage.tsx

      components/
        ResultForm.tsx
        MatchResultEditor.tsx

      hooks/
        useUpdateMatchResult.ts
        useRecalculateScores.ts

      services/
        adminService.ts

      mocks/
        admin.mock.ts

      types/
        admin.types.ts

  main.tsx
```

---

## 8. Ejemplo de feature: partidos

### 8.1 Tipo de dominio

```ts
// src/features/matches/types/match.types.ts

export type MatchStatus = 'SCHEDULED' | 'LIVE' | 'FINISHED';

export type Match = {
  id: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  status: MatchStatus;
  homeScore: number | null;
  awayScore: number | null;
};
```

---

### 8.2 Mock temporal

```ts
// src/features/matches/mocks/matches.mock.ts

import type { Match } from '../types/match.types';

export const matchesMock: Match[] = [
  {
    id: 'match-001',
    homeTeam: 'Argentina',
    awayTeam: 'Brasil',
    startTime: '2026-06-14T21:00:00Z',
    status: 'SCHEDULED',
    homeScore: null,
    awayScore: null,
  },
];
```

---

### 8.3 Servicio mockeado inicial

```ts
// src/features/matches/services/matchesService.ts

import type { Match } from '../types/match.types';
import { matchesMock } from '../mocks/matches.mock';

export const matchesService = {
  async getMatches(): Promise<Match[]> {
    return Promise.resolve(matchesMock);
  },
};
```

---

### 8.4 Servicio con integración real

Cuando el backend esté disponible, se reemplazará únicamente la implementación interna del servicio:

```ts
// src/features/matches/services/matchesService.ts

import { httpClient } from '@/shared/api/httpClient';
import type { Match } from '../types/match.types';

export const matchesService = {
  async getMatches(): Promise<Match[]> {
    const response = await httpClient.get<Match[]>('/matches');
    return response.data;
  },
};
```

No deberían cambiar:

- La página.
- Los componentes.
- Los hooks.
- Las query keys.
- Los tipos.

---

### 8.5 Hook de React Query

```ts
// src/features/matches/hooks/useMatches.ts

import { useQuery } from '@tanstack/react-query';
import { matchesService } from '../services/matchesService';

export function useMatches() {
  return useQuery({
    queryKey: ['matches'],
    queryFn: matchesService.getMatches,
  });
}
```

---

### 8.6 Página

```tsx
// src/features/matches/pages/MatchesPage.tsx

import { useMatches } from '../hooks/useMatches';
import { MatchList } from '../components/MatchList';
import { LoadingState } from '@/shared/components/LoadingState';
import { ErrorState } from '@/shared/components/ErrorState';

export function MatchesPage() {
  const { data: matches, isLoading, isError } = useMatches();

  if (isLoading) {
    return <LoadingState message='Cargando partidos...' />;
  }

  if (isError) {
    return <ErrorState message='No se pudieron cargar los partidos.' />;
  }

  return <MatchList matches={matches ?? []} />;
}
```

---

## 9. Cliente Axios compartido

```ts
// src/shared/api/httpClient.ts

import axios from 'axios';

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
});

httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  },
);
```

---

## 10. Providers

```tsx
// src/app/providers/QueryProvider.tsx

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

type QueryProviderProps = {
  children: ReactNode;
};

export function QueryProvider({ children }: QueryProviderProps) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
```

```tsx
// src/app/providers/AppProviders.tsx

import type { ReactNode } from 'react';
import { QueryProvider } from './QueryProvider';

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return <QueryProvider>{children}</QueryProvider>;
}
```

---

## 11. Routing

```tsx
// src/app/router.tsx

import { createBrowserRouter } from 'react-router-dom';
import { MatchesPage } from '@/features/matches/pages/MatchesPage';
import { PredictionsPage } from '@/features/predictions/pages/PredictionsPage';
import { LeaderboardPage } from '@/features/leaderboard/pages/LeaderboardPage';
import { AdminResultsPage } from '@/features/admin/pages/AdminResultsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MatchesPage />,
  },
  {
    path: '/predictions',
    element: <PredictionsPage />,
  },
  {
    path: '/leaderboard',
    element: <LeaderboardPage />,
  },
  {
    path: '/admin/results',
    element: <AdminResultsPage />,
  },
]);
```

---

## 12. Manejo de estado

### Server state

Se manejará con React Query:

- Partidos.
- Predicciones.
- Ranking.
- Usuario autenticado.
- Resultados.

### Estado local de UI

Se manejará con herramientas simples de React:

- `useState`
- `useReducer`
- Estado interno de formularios

Ejemplos:

- Modal abierto/cerrado.
- Input temporal.
- Filtros visuales.
- Tab seleccionada.

### Estado global

Se evitará agregar una librería global de estado salvo necesidad real.

Para el MVP, se recomienda evitar Zustand, Redux u otra solución global salvo que el flujo lo justifique.

---

## 13. Reglas técnicas

- Las páginas no deben llamar directamente a Axios.
- Los componentes no deben llamar directamente a servicios.
- React Query debe vivir encapsulado dentro de hooks de feature.
- Los servicios no deben importar React Query.
- Los servicios no deben importar componentes.
- Los mocks deben vivir cerca de la feature correspondiente.
- Los mocks deben respetar los mismos tipos que la API real.
- La migración de mock a API real debe hacerse modificando solamente el servicio.
- Los tipos deben vivir cerca del dominio que representan.
- `shared/` solo debe contener utilidades realmente comunes.
- Evitar sobreingeniería.

---

## 14. Criterio de aceptación

La arquitectura frontend se considera correctamente aplicada si:

- La aplicación está organizada por features.
- Cada feature contiene páginas, componentes, hooks, servicios, mocks y tipos.
- Las pantallas pueden desarrollarse usando servicios mockeados.
- La integración real con backend puede hacerse reemplazando la implementación interna de los servicios.
- React Query está encapsulado en hooks.
- Axios está centralizado en `shared/api/httpClient.ts`.
- No existe lógica HTTP dentro de componentes visuales.
- El proyecto puede compilarse y desplegarse como sitio estático en S3 + CloudFront.
