import { createRoot } from 'react-dom/client'
import '@fontsource-variable/signika/wght.css'
import '@fontsource-variable/playfair-display/wght.css'
import '@fontsource/satisfy/400.css'
import './estilos/base.css'
import './estilos/site.css'
import App from './App.jsx'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)

createRoot(document.getElementById('raiz')).render(<App />)
