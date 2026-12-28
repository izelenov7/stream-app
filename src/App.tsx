import { OverlayPage } from './pages/OverlayPage'
import { PanelPage } from './pages/PanelPage'
import type { View } from './view'

type AppProps = {
  view: View
}

export function App({ view }: AppProps) {
  return view === 'overlay' ? <OverlayPage /> : <PanelPage />
}
