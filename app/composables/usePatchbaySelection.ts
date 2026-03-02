import type { SelectionKey } from '~/types/patchbay'

export function usePatchbaySelection() {
  const store = usePatchbayStore()

  function addSel(key: SelectionKey) {
    store.addSelection(key)
  }

  function toggleSel(key: SelectionKey) {
    store.toggleSelection(key)
  }

  function clearSel() {
    store.clearSelection()
  }

  function onMouseUp() {
    store.brushing = false
  }

  return { addSel, toggleSel, clearSel, onMouseUp }
}
