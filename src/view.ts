export type View = 'panel' | 'overlay'

export function parseView(search: string): View {
  return new URLSearchParams(search).get('view') === 'overlay' ? 'overlay' : 'panel'
}

export function applyDocumentView(view: View): void {
  document.documentElement.dataset.view = view
}
