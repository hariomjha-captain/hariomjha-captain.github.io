import { createRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource/mrs-saint-delafield/latin-400.css'
import './index.css'
import './editorial.css'
import App from './App'
import { handleGoogleRedirect } from './lib/googleAuth'

void handleGoogleRedirect()
createRoot(document.getElementById('root')!).render(<App />)
