import { useState, useEffect } from 'react'
import { X, Eye, EyeOff, Save, Clock, History } from 'lucide-react'
import { useTokenStore } from '../../store'
import { t } from '../../core/i18n'
import { showToast } from './Toast'

export default function EditTokenModal() {
  const { isEditModalOpen, selectedToken, closeEditModal, updateToken, categories, settings, decryptTokenValue } = useTokenStore()
  const lang = settings.language
  const [showToken, setShowToken] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [, setDecryptedToken] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    provider: '',
    token: '',
    category: '',
  })

  // Initialize form when modal opens
  useEffect(() => {
    if (isEditModalOpen && selectedToken) {
      // Decrypt token for editing
      decryptTokenValue(selectedToken.token).then((decrypted) => {
        setDecryptedToken(decrypted)
        setFormData({
          name: selectedToken.name,
          provider: selectedToken.provider,
          token: decrypted,
          category: selectedToken.category,
        })
      })
    }
  }, [isEditModalOpen, selectedToken, decryptTokenValue])

  if (!isEditModalOpen || !selectedToken) return null

  const categoryNames: Record<string, string> = {
    aiModels: t('aiModels', lang),
    cloudServices: t('cloudServices', lang),
    devTools: t('devTools', lang),
    database: t('database', lang),
    communication: t('communication', lang),
    payment: t('payment', lang),
    apiServices: t('apiServices', lang),
  }

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.token.trim()) {
      alert(t('nameTokenRequired', lang))
      return
    }

    setIsSaving(true)
    try {
      await updateToken(selectedToken.id, {
        name: formData.name,
        provider: formData.provider,
        token: formData.token,
        category: formData.category,
      })
      showToast(lang === 'zh-CN' ? '保存成功' : 'Saved successfully', 'success')
      closeEditModal()
      // Reset form
      setFormData({ name: '', provider: '', token: '', category: '' })
    } catch (err) {
      showToast(t('saveFailed', lang), 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const handleClose = () => {
    closeEditModal()
    setFormData({ name: '', provider: '', token: '', category: '' })
  }

  return (
    <div className="absolute inset-0 z-50 bg-bg-primary flex flex-col">
      {/* Header */}
      <div className="h-[60px] border-b border-white/5 px-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">{t('editToken', lang)}</h2>
        <button onClick={handleClose} className="p-1 hover:bg-white/5 rounded">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Icon and Name */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-16 h-16 bg-accent-primary/20 rounded-xl flex items-center justify-center text-3xl">
            {selectedToken.icon}
          </div>
          <div className="flex-1">
            <label className="text-xs text-text-muted mb-1 block">{t('name', lang)}</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm outline-none focus:border-accent-primary"
            />
          </div>
        </div>

        {/* Provider */}
        <div>
          <label className="text-xs text-text-muted mb-1 block">{t('provider', lang)}</label>
          <input
            type="text"
            value={formData.provider}
            onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
            className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm outline-none focus:border-accent-primary"
          />
        </div>

        {/* Token */}
        <div>
          <label className="text-xs text-text-muted mb-1 block">{t('tokenValue', lang)}</label>
          <div className="relative">
            <textarea
              value={showToken ? formData.token : formData.token.replace(/./g, '•')}
              onChange={(e) => {
                // Only update if not in hidden mode (to prevent replacing dots with characters)
                if (showToken) {
                  setFormData({ ...formData, token: e.target.value })
                }
              }}
              rows={3}
              className="w-full p-3 pr-10 bg-bg-tertiary border border-white/5 rounded-lg text-sm outline-none focus:border-accent-primary font-mono resize-none"
            />
            <button
              type="button"
              onClick={() => setShowToken(!showToken)}
              className="absolute right-2 top-2 p-1 text-text-muted hover:text-white"
            >
              {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="text-xs text-text-muted mb-1 block">{t('category', lang)}</label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm outline-none focus:border-accent-primary"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {categoryNames[cat.name] || cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Info */}
        <div className="p-4 bg-bg-secondary rounded-xl space-y-2">
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <Clock className="w-4 h-4" />
            <span>{t('createdAt', lang)}: {selectedToken.createdAt}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <History className="w-4 h-4" />
            <span>{t('source', lang)}: {selectedToken.source}</span>
          </div>
        </div>

        {/* History */}
        {selectedToken.history && selectedToken.history.length > 0 && (
          <div>
            <label className="text-xs text-text-muted mb-2 block">{t('history', lang)}</label>
            <div className="space-y-1">
              {selectedToken.history.map((h, idx) => (
                <div key={idx} className="text-xs text-text-muted py-1">
                  {h.time} · {h.action}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full py-3 bg-accent-primary text-white rounded-xl font-medium hover:bg-accent-primary/90 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          {isSaving ? t('save', lang) + '...' : t('save', lang)}
        </button>
      </div>
    </div>
  )
}
