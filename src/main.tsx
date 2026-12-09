// Import StrictMode from React to highlight potential issues in development
import { StrictMode } from 'react'
// Import createRoot from react-dom/client to mount the React 18+ concurrent root
import { createRoot } from 'react-dom/client'
// Import global Tailwind CSS v4, Leaflet map styles, and custom utility animations
import './index.css'
// Import the root App component containing state, routing, and modals
import App from './App'

// Locate the #root DOM element, initialize the React root, and render the application
createRoot(document.getElementById('root')!).render(
  // Wrap the app in StrictMode for extra development-time checks and double-invocation warnings
  <StrictMode>
    {/* Render the top-level FoundIt! application component */}
    <App />
  </StrictMode>,
)
