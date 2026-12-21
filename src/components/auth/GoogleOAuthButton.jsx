import { useGoogleLogin } from '@react-oauth/google'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import GlareHover from '../reactbits/official/GlareHover'

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
export const HAS_GOOGLE_OAUTH = Boolean(GOOGLE_CLIENT_ID)

function GoogleButtonMarkup({ onClick, loading = false, disabled = false, label = 'Continue with Google' }) {
  const isDisabled = loading || disabled
  return (
    <GlareHover
      width="100%"
      height="auto"
      background="rgba(255, 255, 255, 0.03)"
      borderRadius="10px"
      borderColor="rgba(255, 255, 255, 0.09)"
      glareColor="#ffffff"
      glareOpacity={0.14}
      variant="sheen"
      className={`w-full transition-colors ${isDisabled ? 'opacity-60' : 'hover:border-white/20 active:scale-[0.99]'}`}
    >
      <button
        type="button"
        onClick={onClick}
        disabled={isDisabled}
        className="flex w-full items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-zinc-200 hover:text-white cursor-pointer bg-transparent border-0 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Connecting Google...</span>
          </>
        ) : (
          <>
            <svg width="15" height="15" viewBox="0 0 24 24" className="shrink-0">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>{label}</span>
          </>
        )}
      </button>
    </GlareHover>
  )
}

function ConfiguredGoogleButton({ onAccessToken, errorMessage, loading, disabled, label }) {
  const login = useGoogleLogin({
    onSuccess: (tokenResponse) => onAccessToken(tokenResponse.access_token),
    onError: () => toast.error(errorMessage),
  })
  return (
    <GoogleButtonMarkup
      onClick={() => login()}
      loading={loading}
      disabled={disabled}
      label={label}
    />
  )
}

/**
 * Guards useGoogleLogin behind non-empty VITE_GOOGLE_CLIENT_ID so /auth
 * never crashes when OAuth credentials are unset in local environments.
 */
export default function GoogleOAuthButton({
  onAccessToken,
  errorMessage = 'Google sign in failed',
  loading = false,
  disabled = false,
  label = 'Continue with Google',
}) {
  if (!HAS_GOOGLE_OAUTH) {
    return (
      <GoogleButtonMarkup
        onClick={() => toast.error('Google Sign-In requires VITE_GOOGLE_CLIENT_ID in .env')}
        loading={loading}
        disabled={disabled}
        label={label}
      />
    )
  }
  return (
    <ConfiguredGoogleButton
      onAccessToken={onAccessToken}
      errorMessage={errorMessage}
      loading={loading}
      disabled={disabled}
      label={label}
    />
  )
}
