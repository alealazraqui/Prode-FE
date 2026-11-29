import { useCallback, useMemo, useRef } from 'react'
import type { KeyboardEvent, RefCallback } from 'react'

export type GoalInputColumn = 0 | 1

function cellKey(rowIndex: number, column: GoalInputColumn): string {
  return `${rowIndex}:${column}`
}

type UsePredictionGoalsNavigationOptions = {
  onSubmit?: () => void
}

export function usePredictionGoalsNavigation(
  navigableRowIndices: number[],
  { onSubmit }: UsePredictionGoalsNavigationOptions = {},
) {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({})

  const navigableRows = useMemo(
    () => [...navigableRowIndices],
    [navigableRowIndices],
  )

  const focusCell = useCallback((rowIndex: number, column: GoalInputColumn) => {
    const input = inputRefs.current[cellKey(rowIndex, column)]
    if (!input) return

    input.focus()
    input.select()
  }, [])

  const registerGoalInput = useCallback(
    (rowIndex: number, column: GoalInputColumn): RefCallback<HTMLInputElement> =>
      (element) => {
        const key = cellKey(rowIndex, column)
        if (element) {
          inputRefs.current[key] = element
          return
        }

        delete inputRefs.current[key]
      },
    [],
  )

  const handleGoalKeyDown = useCallback(
    (rowIndex: number, column: GoalInputColumn, event: KeyboardEvent<HTMLInputElement>) => {
      const currentRowPosition = navigableRows.indexOf(rowIndex)
      if (currentRowPosition === -1) return

      switch (event.key) {
        case 'ArrowLeft':
          if (column === 1) {
            event.preventDefault()
            focusCell(rowIndex, 0)
          }
          break
        case 'ArrowRight':
          if (column === 0) {
            event.preventDefault()
            focusCell(rowIndex, 1)
          }
          break
        case 'ArrowUp':
          if (currentRowPosition > 0) {
            event.preventDefault()
            focusCell(navigableRows[currentRowPosition - 1], column)
          }
          break
        case 'ArrowDown':
          if (currentRowPosition < navigableRows.length - 1) {
            event.preventDefault()
            focusCell(navigableRows[currentRowPosition + 1], column)
          }
          break
        case 'Enter':
          event.preventDefault()
          if (column === 0) {
            focusCell(rowIndex, 1)
          } else {
            onSubmit?.()
          }
          break
        default:
          break
      }
    },
    [focusCell, navigableRows, onSubmit],
  )

  return { registerGoalInput, handleGoalKeyDown }
}
