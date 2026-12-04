'use client'

import { GoogleOAuthProvider } from '@react-oauth/google'
import App from '../App'

export default function LegacyRouterApp() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <App />
    </GoogleOAuthProvider>
  )
}
