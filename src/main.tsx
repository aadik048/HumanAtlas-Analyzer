import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles/index.css'
import App from './App'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { restoreAllChatHistories } from './hooks/useChat'

// Restore every saved conversation before the first render so returning to an
// organ shows its history immediately.
restoreAllChatHistories()

const container = document.getElementById('root')
if (!container) {
  throw new Error('ATLAS root element #root was not found in index.html')
}

createRoot(container).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
)
