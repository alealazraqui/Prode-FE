import { ChevronDown, Lock, Trash2 } from 'lucide-react'
import { useState } from 'react'

import type { Match } from '@/features/calendar/types/match.types'
import { isPostKickoff } from '@/features/predictions/utils/isPostKickoff'
import { FootballSpinnerBall } from '@/shared/components/loading/FootballSpinnerBall'
import { Button } from '@/shared/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { toast } from '@/shared/lib/toast'
import { cn } from '@/shared/lib/utils'

import {
  KNOCKOUT_LINEUP_MESSAGES,
  KNOCKOUT_LINEUP_POSITION_ROW_LABELS,
} from '../constants/knockoutLineup.constants'
import { useDeleteKnockoutPlayerPick } from '../hooks/useDeleteKnockoutPlayerPick'
import { useSaveKnockoutPlayerPick } from '../hooks/useSaveKnockoutPlayerPick'
import { useUpdateKnockoutPlayerPick } from '../hooks/useUpdateKnockoutPlayerPick'
import type { KnockoutPlayerPick, KnockoutPosition } from '../types/knockoutLineup.types'
import {
  buildKnockoutLineupInitialRows,
  buildKnockoutLineupSaveActions,
  formatKnockoutMatchLabel,
  getKnockoutLineupQuota,
  groupKnockoutLineupRowsByPosition,
  isKnockoutLineupRowComplete,
  resolveRowKickoffAt,
  type KnockoutLineupRowState,
} from '../utils/knockoutLineupUtils'

type KnockoutLineupDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  round: number
  roundLabel: string
  matches: Match[]
  myPicks: KnockoutPlayerPick[]
}

type KnockoutLineupDialogFormProps = {
  round: number
  roundLabel: string
  matches: Match[]
  myPicks: KnockoutPlayerPick[]
  onClose: () => void
}

const selectClassName = cn(
  'flex h-9 w-full rounded-md border border-white/12 bg-black/50 px-2.5 py-1.5 text-xs text-foreground sm:text-sm',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
  'disabled:cursor-not-allowed disabled:opacity-50',
)

const SLOT_GRID_CLASS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-3',
}

function buildFormKey(round: number, myPicks: KnockoutPlayerPick[]): string {
  const roundPicks = myPicks
    .filter((pick) => pick.round === round)
    .map((pick) => `${pick.pickId}:${pick.playerName}:${pick.matchId}`)
    .join('|')
  return `${round}|${roundPicks}`
}

function formatSlotLabel(slotIndex: number): string {
  return KNOCKOUT_LINEUP_MESSAGES.SLOT_LABEL.replace('{n}', String(slotIndex + 1))
}

function DialogSavingOverlay() {
  return (
    <div
      className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-3 rounded-xl bg-black/70 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-label={KNOCKOUT_LINEUP_MESSAGES.DIALOG_SAVING}
    >
      <FootballSpinnerBall ballClassName="h-20 w-20" />
      <p className="text-sm font-semibold text-primary">{KNOCKOUT_LINEUP_MESSAGES.DIALOG_SAVING}</p>
    </div>
  )
}

type LineupSlotCardProps = {
  row: KnockoutLineupRowState
  slotIndex: number
  matches: Match[]
  availableMatches: Match[]
  isSaving: boolean
  isDeleting: boolean
  onUpdate: (rowIndex: number, patch: Partial<KnockoutLineupRowState>) => void
  onDelete: (rowIndex: number, pickId: string) => void
}

function LineupSlotCard({
  row,
  slotIndex,
  matches,
  availableMatches,
  isSaving,
  isDeleting,
  onUpdate,
  onDelete,
}: LineupSlotCardProps) {
  const isOperating = isSaving || isDeleting
  const canDelete = !row.locked && row.pickId != null

  const selectOptions = row.matchId
    ? matches.filter((m) => m.matchId === row.matchId || availableMatches.some((a) => a.matchId === m.matchId))
    : availableMatches

  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-lg border p-3',
        row.locked ? 'border-white/8 bg-white/[0.02]' : 'border-white/12 bg-white/[0.04]',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {formatSlotLabel(slotIndex)}
        </span>
        <div className="flex items-center gap-2">
          {row.locked ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              <Lock className="size-3" aria-hidden />
              Bloqueado
            </span>
          ) : null}
          {canDelete ? (
            <button
              type="button"
              aria-label="Eliminar jugador"
              disabled={isOperating}
              onClick={() => onDelete(row.rowIndex, row.pickId!)}
              className="inline-flex items-center justify-center rounded p-0.5 text-muted-foreground transition-colors hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="size-3.5" aria-hidden />
            </button>
          ) : null}
        </div>
      </div>

      <label className="grid gap-1">
        <span className="text-[11px] font-medium text-foreground/80">
          {KNOCKOUT_LINEUP_MESSAGES.COLUMN_MATCH}
        </span>
        <select
          className={selectClassName}
          value={row.matchId}
          disabled={isOperating || row.locked}
          onChange={(event) => onUpdate(row.rowIndex, { matchId: event.target.value })}
        >
          <option value="">{KNOCKOUT_LINEUP_MESSAGES.SELECT_MATCH_PLACEHOLDER}</option>
          {selectOptions.map((match) => (
            <option key={match.matchId} value={match.matchId}>
              {formatKnockoutMatchLabel(match)}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1">
        <span className="text-[11px] font-medium text-foreground/80">
          {KNOCKOUT_LINEUP_MESSAGES.COLUMN_PLAYER}
        </span>
        <Input
          className="h-9 rounded-md border-white/12 bg-black/50 px-2.5 text-xs sm:text-sm"
          value={row.playerName}
          disabled={isOperating || row.locked}
          autoComplete="off"
          placeholder="Nombre"
          onChange={(event) => onUpdate(row.rowIndex, { playerName: event.target.value })}
        />
      </label>
    </div>
  )
}

type PositionLineupSectionProps = {
  position: KnockoutPosition
  rows: KnockoutLineupRowState[]
  defaultOpen: boolean
  slotGridClass: string
  matches: Match[]
  availableMatches: Match[]
  isSaving: boolean
  isDeleting: boolean
  onUpdate: (rowIndex: number, patch: Partial<KnockoutLineupRowState>) => void
  onDelete: (rowIndex: number, pickId: string) => void
}

function PositionLineupSection({
  position,
  rows,
  defaultOpen,
  slotGridClass,
  matches,
  availableMatches,
  isSaving,
  isDeleting,
  onUpdate,
  onDelete,
}: PositionLineupSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const filledCount = rows.filter((row) => row.playerName.trim().length > 0).length
  const label = KNOCKOUT_LINEUP_POSITION_ROW_LABELS[position]

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full">
      <CollapsibleTrigger
        type="button"
        className={cn(
          'flex w-full items-center justify-between gap-3 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2.5 text-left transition-colors',
          'hover:border-primary/30 hover:bg-white/[0.06]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
        )}
        aria-expanded={open}
      >
        <div className="min-w-0">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-primary">{label}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {filledCount} de {rows.length} {rows.length === 1 ? 'jugador' : 'jugadores'}
          </p>
        </div>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-muted-foreground transition-transform duration-200',
            open && 'rotate-180',
          )}
          aria-hidden
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-2.5 data-[state=closed]:animate-none">
        <div className={cn('grid gap-2.5 sm:gap-3', slotGridClass)}>
          {rows.map((row, slotIndex) => (
            <LineupSlotCard
              key={row.rowIndex}
              row={row}
              slotIndex={slotIndex}
              matches={matches}
              availableMatches={availableMatches}
              isSaving={isSaving}
              isDeleting={isDeleting}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function KnockoutLineupDialogForm({
  round,
  roundLabel,
  matches,
  myPicks,
  onClose,
}: KnockoutLineupDialogFormProps) {
  const savePick = useSaveKnockoutPlayerPick()
  const updatePick = useUpdateKnockoutPlayerPick()
  const deletePick = useDeleteKnockoutPlayerPick()
  const [rows, setRows] = useState<KnockoutLineupRowState[]>(() =>
    buildKnockoutLineupInitialRows(round, myPicks, matches),
  )

  const quota = getKnockoutLineupQuota(round)
  const positionSections = groupKnockoutLineupRowsByPosition(rows)
  const slotGridClass = SLOT_GRID_CLASS[quota] ?? 'grid-cols-1'

  const isSaving = savePick.isPending || updatePick.isPending
  const isDeleting = deletePick.isPending
  const hasSavableRows = rows.some((row) => !row.locked && isKnockoutLineupRowComplete(row))

  const availableMatches = matches.filter((match) => !isPostKickoff(match.kickoffAt))

  function updateRow(rowIndex: number, patch: Partial<KnockoutLineupRowState>) {
    setRows((current) =>
      current.map((row) => {
        if (row.rowIndex !== rowIndex || row.locked) return row

        const next = { ...row, ...patch }
        if (patch.matchId != null) {
          next.kickoffAt = resolveRowKickoffAt(patch.matchId, matches, row.kickoffAt)
        }
        return next
      }),
    )
  }

  async function handleDelete(rowIndex: number, pickId: string) {
    try {
      await deletePick.mutateAsync(pickId)
      setRows((current) =>
        current.map((row) =>
          row.rowIndex === rowIndex
            ? { ...row, pickId: undefined, matchId: '', playerName: '', kickoffAt: undefined }
            : row,
        ),
      )
    } catch {
      // El hook ya muestra el toast de error.
    }
  }

  async function handleSave() {
    const actions = buildKnockoutLineupSaveActions(rows, round)
    if (actions.length === 0) return

    try {
      for (const action of actions) {
        if (action.type === 'update') {
          await updatePick.mutateAsync({ pickId: action.pickId, body: action.body })
        } else {
          await savePick.mutateAsync(action.body)
        }
      }
      toast.success(KNOCKOUT_LINEUP_MESSAGES.SAVE_SUCCESS)
      onClose()
    } catch {
      // Los hooks ya muestran el toast de error.
    }
  }

  const isOperating = isSaving || isDeleting

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      {isOperating ? <DialogSavingOverlay /> : null}

      <DialogHeader className="shrink-0 space-y-1.5 border-b border-white/10 px-5 py-4 pr-12 text-left sm:px-6 sm:pr-14">
        <span className="inline-flex w-fit rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
          {roundLabel}
        </span>
        <DialogTitle className="text-lg font-black tracking-tight text-foreground">
          {KNOCKOUT_LINEUP_MESSAGES.DIALOG_TITLE}
        </DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">
          {KNOCKOUT_LINEUP_MESSAGES.DIALOG_DESCRIPTION}
        </DialogDescription>
      </DialogHeader>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4 touch-pan-y sm:space-y-3.5 sm:px-6 sm:py-5 [scrollbar-color:rgba(251,191,36,0.45)_rgba(255,255,255,0.06)] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-amber-400/45 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-white/5">
        {positionSections.map((section, sectionIndex) => (
          <section key={section.position} aria-label={KNOCKOUT_LINEUP_POSITION_ROW_LABELS[section.position]}>
            <PositionLineupSection
              position={section.position}
              rows={section.rows}
              defaultOpen={sectionIndex === 0}
              slotGridClass={slotGridClass}
              matches={matches}
              availableMatches={availableMatches}
              isSaving={isSaving}
              isDeleting={isDeleting}
              onUpdate={updateRow}
              onDelete={(rowIndex, pickId) => void handleDelete(rowIndex, pickId)}
            />
          </section>
        ))}
      </div>

      <DialogFooter className="shrink-0 gap-2 border-t border-white/10 px-5 py-4 sm:justify-end sm:px-6">
        <Button
          type="button"
          variant="outline"
          className="h-10 border-white/15 bg-black/40 text-foreground sm:min-w-28"
          onClick={onClose}
          disabled={isOperating}
        >
          {KNOCKOUT_LINEUP_MESSAGES.DIALOG_CANCEL}
        </Button>
        <Button
          type="button"
          className="h-10 min-w-28 rounded-lg text-sm font-bold shadow-[0_10px_28px_rgba(234,179,8,0.22)]"
          onClick={() => void handleSave()}
          disabled={isOperating || !hasSavableRows}
          aria-busy={isSaving}
        >
          {KNOCKOUT_LINEUP_MESSAGES.DIALOG_SAVE}
        </Button>
      </DialogFooter>
    </div>
  )
}

export function KnockoutLineupDialog({
  open,
  onOpenChange,
  round,
  roundLabel,
  matches,
  myPicks,
}: KnockoutLineupDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'flex max-h-[92dvh] flex-col gap-0 overflow-hidden border-white/12 bg-[#0a0a0a]/98 p-0',
          'top-auto right-0 bottom-0 left-0 w-full max-w-none translate-x-0 translate-y-0 rounded-b-none rounded-t-2xl',
          'sm:top-[50%] sm:right-auto sm:bottom-auto sm:left-[50%] sm:w-[calc(100%-2rem)] sm:max-h-[calc(100dvh-2rem)] sm:max-w-4xl sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-xl',
        )}
      >
        {open ? (
          <KnockoutLineupDialogForm
            key={buildFormKey(round, myPicks)}
            round={round}
            roundLabel={roundLabel}
            matches={matches}
            myPicks={myPicks}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
