import { useState } from 'react'
import { KeyRound, Eye, EyeOff } from 'lucide-react'
import { useTokenStore } from '../../store'
import { t } from '../../core/i18n'

export default function LockScreen() {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [attempts, setAttempts] = useState(0)
  const { unlockApp, settings } = useTokenStore()
  const lang = settings.language

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!password) {
      setError(t('enterPassword', lang))
      return
    }

    const success = await unlockApp(password)
    
    if (!success) {
      setAttempts((prev) => prev + 1)
      setError(lang === 'zh-CN' 
        ? `密码错误，请重试（剩余 ${5 - attempts - 1} 次机会）` 
        : `Incorrect password (${5 - attempts - 1} attempts remaining)`
      )
      setPassword('')
    }
  }

  return (
    <div className="h-full flex flex-col items-center justify-center p-8">
      <div className="w-20 h-20 bg-accent-primary/20 rounded-2xl flex items-center justify-center mb-6">
        <KeyRound className="w-10 h-10 text-accent-primary" />
      </div>
      <h1 className="text-2xl font-bold font-outfit mb-2">{t('appName', lang)}</h1>
      <p className="text-text-muted text-sm mb-8">{t('enterPassword', lang)}</p>
      
      <form onSubmit={handleUnlock} className="w-full max-w-xs">
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('enterPassword', lang)}
            className="w-full h-12 px-4 pr-10 bg-bg-secondary border border-white/10 rounded-xl text-center outline-none focus:border-accent-primary transition-colors text-sm"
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
        
        {error && (
          <div className="mt-3 p-3 bg-accent-error/10 text-accent-error rounded-lg text-sm text-center">
            {error}
          </div>
        )}
        
        <button
          type="submit"
          className="w-full h-12 mt-4 bg-accent-primary text-white rounded-xl font-medium hover:bg-accent-primary/90 transition-colors"
        >
          {t('unlock', lang)}
        </button>
      </form>
      
      <p className="mt-6 text-xs text-text-muted text-center">
        {t('forgotPasswordHint', lang)}
      </p>
    </div>
  )
}
