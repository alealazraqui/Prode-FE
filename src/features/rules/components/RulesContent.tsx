import type { ReactNode } from 'react'

import { PrizesTable } from './PrizesTable'

export function RulesSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="rounded-2xl border border-white/12 bg-[rgba(10,10,10,0.82)] p-5 backdrop-blur-lg sm:p-6">
      <h2 className="mb-4 font-extrabold uppercase text-primary">{title}</h2>
      <div className="space-y-3.5 text-muted-foreground">{children}</div>
    </section>
  )
}

export function RulesList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2.5 pl-5 marker:text-primary/70">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function RulesContent() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 pb-8">
      <RulesSection title="Puntajes">
        <p>Los puntos se acumulan de la siguiente manera:</p>
        <RulesList
          items={[
            '+3 por acertar el resultado exacto del partido.',
            '+1 por acertar quién gana o si empatan.',
            'Goles de jugadores: +1 si es delantero, +2 si es mediocampista y +3 si es defensor.',
          ]}
        />
      </RulesSection>

      <RulesSection title="Distribución del calendario">
        <p>
          El calendario alterna aleatoriamente entre tres tipos de día. La frecuencia se reparte de
          forma equitativa entre días comunes, de robo y de jugadores, sujeta a ajustes de la
          organización.
        </p>
        <RulesList
          items={[
            'Día común: no hay reglas adicionales. Se aplica solo el puntaje base.',
            'Día de robo: los últimos 3 puestos del ranking pueden elegir un partido de cualquier jugador y quitarle los puntos que haya sumado en ese partido. Si hay empate en los últimos 3 lugares, todos los empatados pueden robar.',
            'No todos los partidos del calendario estarán disponibles para robar: solo la mitad, elegidos de forma aleatoria y distinta para cada jugador.',
            'Podés robar a cualquier jugador del grupo. Si ese jugador ya fue elegido por otro ladrón ese día, el sistema te avisará que no se puede.',
            'Cada jugador puede ser robado una sola vez por día y en un solo partido. No se puede aplicar más de un robo al mismo jugador en el mismo día.',
            'Los resultados de los robos se verán una vez que se carguen los resultados en el calendario.',
          ]}
        />
      </RulesSection>

      <RulesSection title="Premios del prode">
        <p>
          Cada puesto aporta al pozo según la tabla. Los primeros puestos aportan menos y los últimos
          aportan más. Algunos de los últimos puestos también cubren los regalos del podio.
        </p>
        <PrizesTable />
      </RulesSection>

      <RulesSection title="Carga de predicciones">
        <p>
          Podés agregar y modificar tus predicciones hasta el momento en que arranque cada partido.
          Los resultados de los demás jugadores no se muestran hasta que el partido haya comenzado.
          Si no cargás un partido, ese partido no suma puntos.
        </p>
      </RulesSection>

      <RulesSection title="Actualización de puntos">
        <RulesList
          items={[
            'Los puntos se actualizarán lo más rápido posible, pero no en tiempo real.',
            'En los días de robo, el mecanismo se activa al inicio del día para calcular quiénes ocupan los últimos puestos.',
          ]}
        />
      </RulesSection>

      <RulesSection title="Elección de jugadores">
        <p>
          El botón para cargar tus goleadores se muestra habilitado únicamente en los partidos
          futuros del calendario.
        </p>
        <p>
          Los goleadores se cargan manualmente: tenés que ingresar nombre y apellido del jugador.
          Para determinar la posición del jugador (delantero, mediocampista o defensor) se utilizará
          la página de{' '}
          <a
            href="https://www.promiedos.com.ar"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline-offset-2 hover:underline"
          >
            Promiedos
          </a>
          . Los goles de penal no cuentan en las sumatorias.
        </p>
        <p>
          Cualquier ambigüedad sobre el nombre ingresado o la posición en la que se cargó será
          resuelta por la organización.
        </p>
      </RulesSection>

      <RulesSection title="Disposiciones finales">
        <RulesList
          items={[
            'Cualquier problema o situación no prevista será definida por la organización.',
            'Las reglas de las fases finales pueden modificarse. El cambio se comunica antes de que empiece esa fase.',
          ]}
        />
      </RulesSection>
    </div>
  )
}
