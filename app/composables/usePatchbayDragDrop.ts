import type { SelectionKey } from '~/types/patchbay'

export function usePatchbayDragDrop() {
  const store = usePatchbayStore()

  function onDragStart(key: SelectionKey, e: DragEvent) {
    if (!store.isSelected(key)) {
      store.clearSelection()
      store.addSelection(key)
    }
    store.dragSource = {
      bi: Number((e.currentTarget as HTMLElement).dataset.bi),
      ri: Number((e.currentTarget as HTMLElement).dataset.ri),
      pi: Number((e.currentTarget as HTMLElement).dataset.pi),
    }
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
  }

  function onDragEnd() {
    store.dragSource = null
  }

  function onDrop(db: number, dr: number, dp: number) {
    const src = store.dragSource
    if (!src) return
    if (store.selectionCount > 0) {
      store.swapSelectionTo(db, dr, dp)
    }
    else {
      store.swapPoints(src.bi, src.ri, src.pi, db, dr, dp)
    }
    store.dragSource = null
  }

  return { onDragStart, onDragEnd, onDrop }
}
