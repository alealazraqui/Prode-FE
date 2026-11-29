import { RulesList, RulesSection } from './RulesContent'

const TABLE_HEADER_CLASS =
  'border border-white/15 bg-white/5 px-3 py-2.5 text-left text-sm font-bold uppercase tracking-wide text-primary'

const TABLE_CELL_CLASS = 'border border-white/10 px-3 py-2.5 text-sm text-muted-foreground'

const TABLE_CELL_TOTAL_CLASS =
  'border border-white/10 px-3 py-2.5 text-sm font-bold text-foreground text-center'

type ScoreRow = {
  prediction: string
  result: string
  breakdown: string
  total: string
}

const TR_TE_ROWS: ScoreRow[] = [
  { prediction: 'TR · 2-1 Local', result: '2-1 Local en TR', breakdown: '+3 exacto', total: '3' },
  { prediction: 'TR · 1-0 Local', result: '2-1 Local en TR', breakdown: '+1 tendencia', total: '1' },
  { prediction: 'TR · 2-1 Local', result: '2-1 Local en TE', breakdown: '+1 tendencia (momento incorrecto)', total: '1' },
  { prediction: 'TR · 2-1 Local', result: '0-1 Visit. en TR', breakdown: '0', total: '0' },
  { prediction: 'TR · 2-1 Local', result: '0-1 Visit. en TE', breakdown: '0', total: '0' },
  { prediction: 'TR · 2-1 Local', result: '1-1 → penales', breakdown: '0', total: '0' },
  { prediction: 'TE · 2-1 Local', result: '2-1 Local en TE', breakdown: '+1 bonus TE +3 exacto', total: '4' },
  { prediction: 'TE · 1-0 Local', result: '2-1 Local en TE', breakdown: '+1 bonus TE +1 tendencia', total: '2' },
  { prediction: 'TE · 2-1 Local', result: '2-1 Local en TR', breakdown: '+1 tendencia (momento incorrecto)', total: '1' },
  { prediction: 'TE · 1-0 Local', result: '2-1 Local en TR', breakdown: '+1 tendencia', total: '1' },
  { prediction: 'TE · 2-1 Local', result: '0-1 Visit. en TE', breakdown: '0 (tendencia incorrecta)', total: '0' },
  { prediction: 'TE · 2-1 Local', result: '0-1 Visit. en TR', breakdown: '0', total: '0' },
  { prediction: 'TE · 2-1 Local', result: '1-1 → penales', breakdown: '0', total: '0' },
]

const PENALTY_ROWS: ScoreRow[] = [
  { prediction: 'Pen Local · 2-2', result: '2-2 → Local gana', breakdown: '+1 tend. +2 exacto +1 pen +1 gan.', total: '5' },
  { prediction: 'Pen Local · 1-1', result: '1-1 → Local gana', breakdown: '+1 tend. +2 exacto +1 pen +1 gan.', total: '5' },
  { prediction: 'Pen Local · 2-2', result: '2-2 → Visit. gana', breakdown: '+1 tend. +2 exacto +1 pen', total: '4' },
  { prediction: 'Pen Local · 1-1', result: '1-1 → Visit. gana', breakdown: '+1 tend. +2 exacto +1 pen', total: '4' },
  { prediction: 'Pen Local · 2-2', result: '1-1 → Local gana', breakdown: '+1 tend. +1 pen +1 gan.', total: '3' },
  { prediction: 'Pen Local · 1-1', result: '2-2 → Local gana', breakdown: '+1 tend. +1 pen +1 gan.', total: '3' },
  { prediction: 'Pen Local · 2-2', result: '1-1 → Visit. gana', breakdown: '+1 tend. +1 pen', total: '2' },
  { prediction: 'Pen Local · 1-1', result: '2-2 → Visit. gana', breakdown: '+1 tend. +1 pen', total: '2' },
  { prediction: 'Pen Local · 1-1', result: '2-1 Local en TR', breakdown: '0', total: '0' },
  { prediction: 'Pen Local · 1-1', result: '2-1 Local en TE', breakdown: '0', total: '0' },
]

function ScoreTable({ rows }: { rows: ScoreRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl">
      <table className="w-full min-w-[520px] border-collapse text-base">
        <thead>
          <tr>
            <th className={TABLE_HEADER_CLASS}>Predicción</th>
            <th className={TABLE_HEADER_CLASS}>Resultado real</th>
            <th className={TABLE_HEADER_CLASS}>Desglose</th>
            <th className={`${TABLE_HEADER_CLASS} text-center`}>Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="even:bg-white/[0.02]">
              <td className={TABLE_CELL_CLASS}>{row.prediction}</td>
              <td className={TABLE_CELL_CLASS}>{row.result}</td>
              <td className={TABLE_CELL_CLASS}>{row.breakdown}</td>
              <td className={TABLE_CELL_TOTAL_CLASS}>{row.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const STEAL_RULES = [
  '16avos: los 3 últimos del ranking pueden robar. Cada uno tiene 8 partidos elegidos al azar entre los 16 disponibles.',
  'Octavos: los 2 últimos del ranking, incluidos los empates, pueden robar. Cada uno tiene 4 partidos elegidos al azar entre los 8 disponibles.',
  'Desde cuartos de final no hay robos.',
  'No se puede robar a quien ya fue robado en la ronda anterior.',
  'No se puede robar dos veces a la misma persona en la misma ronda.',
  'Quien roba tiene toda la ronda para elegir a quién. No se puede confirmar un robo si el partido ya comenzó.',
  'Se transfieren todos los puntos que el partido haya sumado al momento del robo: resultado, bonus de tiempo extra y bonus de penales.',
]

const PLAYER_RULES = [
  'Los jugadores se cargan por jornada (ronda eliminatoria). No hay picks por día como en la primera ronda.',
  'Para cada jornada se eligen tripletes: 1 delantero + 1 mediocampista + 1 defensor.',
  'Cantidad de tripletes por jornada: 16avos ×3 (9 jugadores), Octavos ×2 (6 jugadores), Cuartos ×1 (3 jugadores), Semis ×1 (3 jugadores).',
  'Final y 3er puesto comparten un único triplete para los dos partidos: cargás 3 jugadores una sola vez y valen para la Final y el partido por el tercer puesto (no es un triplete por partido).',
  'Para cargar un triplete: elegí la jornada en la página de eliminatorias, abrí la ventana de jugadores e ingresá nombre y apellido de cada jugador. La posición (delantero, mediocampista o defensor) se determina según Promiedos.',
  'Podés colocar o cambiar un jugador en cada puesto mientras el partido donde juega todavía no haya empezado.',
  'Si el jugador que cargaste ya quedó asociado a un partido que comenzó, ese puesto se bloquea y no podés modificarlo.',
  'Podés guardar tripletes incompletos: los puestos sin partido asignado, o cuyo partido aún no arrancó, siguen editables.',
  'Puntuación por jugador que mete gol: delantero +1, mediocampista +2, defensor +3. Cada jugador suma una sola vez por jornada aunque haga más de un gol.',
  'No cuentan los goles de penal. Los puntos suman al ranking general.',
]

export function KnockoutRulesContent() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 pb-8 text-base leading-relaxed">
      <RulesSection title="Cómo funciona la segunda ronda">
        <p>
          A diferencia de la primera ronda donde los partidos se organizan por día, en la segunda
          ronda todo se organiza por <strong className="text-foreground">ronda eliminatoria</strong>:
          16avos, 8vos, Cuartos, Semis, 3er puesto y Final.
        </p>
        <p>
          Cada ronda tiene sus propios partidos, predicciones y jugadores. Navegás entre rondas
          usando las pestañas en la página de eliminatorias. Los partidos sin equipos definidos
          todavía muestran el estado <strong className="text-foreground">Pendiente de carga</strong>.
        </p>
      </RulesSection>

      <RulesSection title="Cómo cargar una predicción">
        <p>
          En los partidos eliminatorios siempre hay un ganador. Al cargar tu predicción tenés que
          elegir <strong className="text-foreground">dos cosas</strong>:
        </p>
        <RulesList
          items={[
            'El momento en que se define el partido: Tiempo Regular (TR), Tiempo Extra (TE) o Penales.',
            'El resultado: marcador con un ganador. Si elegís Penales, el marcador debe ser empate y además elegís quién gana la tanda.',
          ]}
        />
        <p>
          No podés cargar un empate si elegiste tiempo regular o tiempo extra, y no podés cargar un
          resultado con ganador si elegiste penales. El sistema avisa si hay una inconsistencia.
          Igual que en la primera ronda, no podés editar una predicción una vez que el partido
          comenzó.
        </p>
      </RulesSection>

      <RulesSection title="Sistema de puntuación">
        <p>Los puntos se calculan combinando hasta cuatro componentes:</p>
        <RulesList
          items={[
            '+1 Tendencia: acertaste quién ganó en TR o TE, o acertaste que fue a penales (empate).',
            '+2 Exacto (total +3): acertaste el marcador exacto en el momento correcto (TR en TR, TE en TE).',
            '+1 Bonus TE: acertaste que el partido se definió en tiempo extra. Requiere tendencia correcta.',
            '+1 Bonus Penales: acertaste que fue a penales. Requiere tendencia correcta (empate).',
            '+1 Bonus Ganador Penales: acertaste quién ganó la tanda. Requiere bonus penales.',
          ]}
        />
        <p>
          Si acertaste el marcador pero en el momento equivocado (predijiste tiempo regular y se
          definió en tiempo extra, o al revés), solo sumás +1 por tendencia. Las tablas de abajo
          muestran todas las combinaciones posibles.
        </p>
      </RulesSection>

      <RulesSection title="Combinaciones — Tiempo Regular y Tiempo Extra">
        <p>
          Formato de predicción: <strong className="text-foreground">Momento · Marcador</strong>.
          TR = Tiempo Regular, TE = Tiempo Extra.
        </p>
        <ScoreTable rows={TR_TE_ROWS} />
      </RulesSection>

      <RulesSection title="Combinaciones — Penales">
        <p>
          Formato de predicción: <strong className="text-foreground">Pen Ganador · Marcador del empate</strong>.
          El ganador es el equipo que acertás que ganará la tanda de penales.
        </p>
        <ScoreTable rows={PENALTY_ROWS} />
      </RulesSection>

      <RulesSection title="Robos en segunda ronda">
        <RulesList items={STEAL_RULES} />
      </RulesSection>

      <RulesSection title="Jugadores en segunda ronda">
        <RulesList items={PLAYER_RULES} />
      </RulesSection>

    </div>
  )
}
