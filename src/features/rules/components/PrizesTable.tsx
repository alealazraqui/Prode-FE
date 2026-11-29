import { PRIZE_ROWS } from '../constants/rules.constants'

export function PrizesTable() {
  return (
    <div className="overflow-hidden rounded-xl border border-white/12 bg-[rgba(10,10,10,0.82)] backdrop-blur-lg">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] text-left">
          <thead>
            <tr
              className="border-b border-white/10 text-sm font-semibold uppercase tracking-wider text-muted-foreground"
              style={{
                background: 'linear-gradient(90deg, rgba(34,197,94,0.1) 0%, transparent 100%)',
              }}
            >
              <th className="px-4 py-3">Puesto</th>
              <th className="px-4 py-3">Aporte</th>
              <th className="hidden px-4 py-3 sm:table-cell">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {PRIZE_ROWS.map((row) => (
              <tr
                key={row.position}
                className="border-b border-white/5 last:border-b-0 transition-colors hover:bg-white/[0.03]"
              >
                <td className="px-4 py-3.5 font-sans font-semibold tabular-nums text-foreground">
                  {row.position}
                </td>
                <td className="px-4 py-3.5 font-sans font-semibold text-primary tabular-nums">
                  {row.amount}
                </td>
                <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                  {row.note ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-2 border-t border-white/10 px-4 py-3 sm:hidden">
        {PRIZE_ROWS.filter((row) => row.note).map((row) => (
          <p key={row.position} className="text-sm text-muted-foreground">
            <span className="font-sans font-semibold text-foreground">{row.position}:</span> {row.note}
          </p>
        ))}
      </div>
    </div>
  )
}
