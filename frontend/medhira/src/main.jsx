import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import { MotionConfig } from 'framer-motion'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <Toaster position='top-right' toastOptions={{
        duration: 3000,
        style: {
          background: 'rgb(var(--neutral-900))',
          color: 'rgb(var(--ink))',
          border: '1px solid rgb(var(--neutral-700))',
        },
      }}/>
      {/* Follows the system's reduced-motion setting. */}
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </AuthProvider>
  </StrictMode>,
)
