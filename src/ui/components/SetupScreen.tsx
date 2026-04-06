import { useState } from 'react'
import { KeyRound, Eye, EyeOff, Check, X, Globe } from 'lucide-react'
import { useTokenStore } from '../../store'
import { t } from '../../core/i18n'
import { 
  validatePasswordStrength, 
  getPasswordStrengthLabel, 
  getPasswordStrengthColor 
} from '../../core/password'

export default function SetupScreen() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  // Use selector to only subscribe to language changes, not entire settings
  const lang = useTokenStore((state) => state.settings.language)
  const setupPassword = useTokenStore((state) => state.setupPassword)
  const setLanguage = useTokenStore((state) => state.setLanguage)

  const strength = validatePasswordStrength(password)
  const strengthColor = getPasswordStrengthColor(strength.score)
  const strengthLabel = getPasswordStrengthLabel(strength.score)
  
  // Check if confirm password matches but doesn't show error
  const confirmMismatch = confirmPassword && password !== confirmPassword
  const confirmMatch = confirmPassword && password === confirmPassword && password.length > 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validate password
    if (!strength.valid) {
      setError(strength.feedback[0] || t('passwordRequirements', lang))
      return
    }

    // Check confirmation
    if (password !== confirmPassword) {
      setError(t('passwordMismatch', lang))
      return
    }

    setIsLoading(true)
    try {
      await setupPassword(password)
    } catch (err) {
      setError(t('setupPasswordFailed', lang))
      setIsLoading(false)
    }
  }

  const requirements = [
    { label: t('min12Chars', lang), met: password.length >= 12 },
    { label: t('uppercase', lang), met: /[A-Z]/.test(password) },
    { label: t('lowercase', lang), met: /[a-z]/.test(password) },
    { label: t('number', lang), met: /[0-9]/.test(password) },
    { label: t('specialChar', lang), met: /[!@#$%^&*()_+=[\]{}|;:,.<>?/~`-]/.test(password) },
  ]

  // Check if all requirements are met
  const allRequirementsMet = requirements.every(r => r.met)
  // Button should be enabled when both password is valid and matches confirmation
  const isButtonEnabled = allRequirementsMet && password === confirmPassword && confirmPassword.length > 0 && !isLoading

  return (
    <div className="h-full flex flex-col items-center justify-start px-6 pt-16 pb-8 overflow-y-auto relative">
      {/* Language Switcher - Top Right */}
      <div className="absolute top-4 right-4">
        <button
          onClick={() => setLanguage(lang === 'zh-CN' ? 'en' : 'zh-CN')}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-text-muted hover:text-white bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 hover:border-white/20 transition-colors"
          title={lang === 'zh-CN' ? 'Switch to English' : '切换到中文'}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang === 'zh-CN' ? 'EN' : '中'}</span>
        </button>
      </div>

      <div className="flex justify-center mb-6 shrink-0">
        <div className="w-20 h-20 bg-accent-primary/20 rounded-2xl flex items-center justify-center shrink-0">
          <KeyRound className="w-10 h-10 text-accent-primary shrink-0" />
        </div>
      </div>
      
      <h1 className="text-2xl font-bold font-outfit mb-2">{t('welcome', lang)}</h1>
      <p className="text-text-muted text-sm mb-8 text-center">
        {t('setupDesc', lang)}<br/>
        <span className="text-xs">{t('setupWarning', lang)}</span>
      </p>
      
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        {/* Password Input */}
        <div>
          <label className="text-sm text-text-muted mb-1 block">{t('setMasterPassword', lang)}</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('enterStrongPassword', lang)}
              className="w-full h-12 px-4 pr-10 bg-bg-secondary border border-white/10 rounded-xl outline-none focus:border-accent-primary transition-colors text-sm"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          
          {/* Strength Indicator */}
          {password && (
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-text-muted">{t('passwordStrength', lang)}</span>
                <span style={{ color: strengthColor }}>{strengthLabel}</span>
              </div>
              <div className="h-1 bg-bg-tertiary rounded-full overflow-hidden">
                <div 
                  className="h-full transition-all duration-300"
                  style={{ 
                    width: `${strength.percentage}%`,
                    backgroundColor: strengthColor 
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="text-sm text-text-muted mb-1 block">{t('confirmPassword', lang)}</label>
          <div className="relative">
            <input
              type={showConfirm ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={t('enterPasswordAgain', lang)}
              className={`w-full h-12 px-4 pr-10 bg-bg-secondary border rounded-xl outline-none transition-colors text-sm ${
                confirmMismatch ? 'border-accent-error focus:border-accent-error' : 'border-white/10 focus:border-accent-primary'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          
          {/* Confirm Status */}
          {confirmPassword && (
            <div className="mt-1">
              {confirmMismatch ? (
                <div className="flex items-center gap-1 text-xs text-accent-error">
                  <X className="w-3 h-3" />
                  <span>{t('passwordMismatch', lang)}</span>
                </div>
              ) : confirmMatch ? (
                <div className="flex items-center gap-1 text-xs text-green-500">
                  <Check className="w-3 h-3" />
                  <span>{t('passwordMatch', lang)}</span>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Requirements */}
        <div className="p-3 bg-bg-secondary rounded-lg">
          <p className="text-xs text-text-muted mb-2">{t('passwordRequirements', lang)}</p>
          <div className="space-y-1">
            {requirements.map((req, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs">
                {req.met ? (
                  <Check className="w-3 h-3 text-green-500" />
                ) : (
                  <X className="w-3 h-3 text-text-muted" />
                )}
                <span className={req.met ? 'text-green-500' : 'text-text-muted'}>
                  {req.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-accent-error/10 text-accent-error rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isButtonEnabled}
          className="w-full h-12 bg-accent-primary text-white rounded-xl font-medium hover:bg-accent-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-4"
        >
          {isLoading ? t('creating', lang) : t('createVault', lang)}
        </button>

        {/* Forgot Password Hint */}
        <p className="text-xs text-text-muted text-center">
          {t('forgotPasswordHint', lang)}
        </p>
      </form>
      <div className="h-4" />
    </div>
  )
}
