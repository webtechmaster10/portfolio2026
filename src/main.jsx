import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { preventCopying } from './noCopy.js'

preventCopying()

// Always land on the desk scene; the book is opened by the visitor.
if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
