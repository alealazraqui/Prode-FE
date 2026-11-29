import { useState } from 'react'

import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'

import { LINEUP_MESSAGES } from '../constants/lineup.constants'
import type { LineupPickFormValues } from '../types/lineup.types'

type LineupPicksDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialPicks?: LineupPickFormValues
  onSave: (picks: LineupPickFormValues) => void
  isSaving?: boolean
}

const emptyPicks: LineupPickFormValues = {
  defensor: '',
  mediocampista: '',
  delantero: '',
}

type LineupPicksDialogFormProps = {
  initialPicks?: LineupPickFormValues
  onSave: (picks: LineupPickFormValues) => void
  isSaving: boolean
  onCancel: () => void
}

function LineupPicksDialogForm({
  initialPicks,
  onSave,
  isSaving,
  onCancel,
}: LineupPicksDialogFormProps) {
  const [form, setForm] = useState<LineupPickFormValues>(initialPicks ?? emptyPicks)

  function handleFieldChange(field: keyof LineupPickFormValues, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleSave() {
    onSave(form)
  }

  const canSave =
    form.defensor.trim().length > 0 &&
    form.mediocampista.trim().length > 0 &&
    form.delantero.trim().length > 0

  return (
    <>
      <DialogHeader>
        <DialogTitle>{LINEUP_MESSAGES.DIALOG_TITLE}</DialogTitle>
        <DialogDescription>{LINEUP_MESSAGES.DIALOG_DESCRIPTION}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-2">
        <label className="grid gap-2">
          <span className="text-sm font-medium text-foreground">
            {LINEUP_MESSAGES.COLUMN_DEFENSOR}
          </span>
          <Input
            value={form.defensor}
            onChange={(event) => handleFieldChange('defensor', event.target.value)}
            disabled={isSaving}
            autoComplete="off"
          />
        </label>
        <label className="grid gap-2">
          <span className="text-sm font-medium text-foreground">
            {LINEUP_MESSAGES.COLUMN_MEDIOCAMPISTA}
          </span>
          <Input
            value={form.mediocampista}
            onChange={(event) => handleFieldChange('mediocampista', event.target.value)}
            disabled={isSaving}
            autoComplete="off"
          />
        </label>
        <label className="grid gap-2">
          <span className="text-sm font-medium text-foreground">
            {LINEUP_MESSAGES.COLUMN_DELANTERO}
          </span>
          <Input
            value={form.delantero}
            onChange={(event) => handleFieldChange('delantero', event.target.value)}
            disabled={isSaving}
            autoComplete="off"
          />
        </label>
      </div>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          className="border-white/15 text-foreground"
          onClick={onCancel}
          disabled={isSaving}
        >
          {LINEUP_MESSAGES.DIALOG_CANCEL}
        </Button>
        <Button type="button" onClick={handleSave} disabled={isSaving || !canSave} aria-busy={isSaving}>
          {LINEUP_MESSAGES.DIALOG_SAVE}
        </Button>
      </DialogFooter>
    </>
  )
}

function buildFormKey(initialPicks?: LineupPickFormValues): string {
  if (initialPicks == null) return 'empty'
  return `${initialPicks.defensor}|${initialPicks.mediocampista}|${initialPicks.delantero}`
}

export function LineupPicksDialog({
  open,
  onOpenChange,
  initialPicks,
  onSave,
  isSaving = false,
}: LineupPicksDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {open ? (
          <LineupPicksDialogForm
            key={buildFormKey(initialPicks)}
            initialPicks={initialPicks}
            onSave={onSave}
            isSaving={isSaving}
            onCancel={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
