import { useState, useRef } from 'react'
import { Clipboard, Edit3, X, Eye, EyeOff, Trash2, Check, Edit2, FileText } from 'lucide-react'
import { useTokenStore } from '../../store'
import { Token } from '../../core/types'
import { performIntelligentScan, ExtractedToken } from '../../utils/tokenExtractor'
import { v4 as uuidv4 } from 'uuid'
import { t } from '../../core/i18n'
import { showToast } from './Toast'

export default function AddTokenModal() {
  const { isAddModalOpen, closeAddModal, addToken, categories, settings } = useTokenStore()
  const lang = settings.language
  const [showManualForm, setShowManualForm] = useState(false)
  const [showToken, setShowToken] = useState(false)
  const [scanResults, setScanResults] = useState<ExtractedToken[]>([])
  const [pasteText, setPasteText] = useState('')
  const [showPasteInput, setShowPasteInput] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editForm, setEditForm] = useState({ name: '', provider: '', token: '' })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [manualToken, setManualToken] = useState({
    name: '',
    provider: '',
    token: '',
    category: 'aiModels',
  })

  if (!isAddModalOpen) return null

  const categoryNames: Record<string, string> = {
    aiModels: t('aiModels', lang),
    cloudServices: t('cloudServices', lang),
    devTools: t('devTools', lang),
    database: t('database', lang),
    communication: t('communication', lang),
    payment: t('payment', lang),
    apiServices: t('apiServices', lang),
  }

  const handleFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) {
        processText(text, 'clipboard')
        return
      }
    } catch (err) {
      console.log('Direct clipboard access failed, showing paste input')
    }
    setShowPasteInput(true)
  }

  const processText = (text: string, source: ExtractedToken['source']) => {
    if (!text.trim()) {
      alert(t('contentEmpty', lang))
      return
    }
    const results = performIntelligentScan(text, source)
    if (results.length > 0) {
      setScanResults(results)
    } else {
      alert(t('noTokenRecognized', lang))
    }
  }

  const handlePasteSubmit = () => {
    processText(pasteText, 'clipboard')
    setPasteText('')
    setShowPasteInput(false)
  }

  const handleFromFile = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      // Only support text files
      if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md') || file.name.endsWith('.env')) {
        const text = await file.text()
        if (!text.trim()) {
          alert(t('fileEmpty', lang))
          return
        }
        const results = performIntelligentScan(text, 'clipboard', file.name)
        if (results.length > 0) {
          setScanResults(results)
        } else {
          alert(t('noTokenRecognized', lang))
        }
      } else {
        alert(t('textFileOnly', lang))
      }
    } catch (err) {
      console.error(err)
      alert(t('fileProcessFailed', lang) + ': ' + (err instanceof Error ? err.message : t('unknownError', lang)))
    }
    // Reset input
    e.target.value = ''
  }

  const handleManualSubmit = async () => {
    const newToken: Token = {
      id: uuidv4(),
      name: manualToken.name,
      provider: manualToken.provider,
      token: manualToken.token,
      category: manualToken.category,
      createdAt: new Date().toISOString().split('T')[0],
      usedIn: [],
      icon: '📋',
      source: 'manual',
      history: [{ action: t('manualCreate', lang), time: new Date().toLocaleString(lang) }],
    }
    await addToken(newToken)
    showToast(lang === 'zh-CN' ? '添加成功' : 'Added successfully', 'success')
    setManualToken({ name: '', provider: '', token: '', category: 'aiModels' })
    setShowManualForm(false)
    closeAddModal()
  }

  const getCategoryIcon = (category: string): string => {
    const icons: Record<string, string> = {
      aiModels: '🤖',
      cloudServices: '☁️',
      devTools: '🔧',
      database: '🗄️',
      communication: '💬',
      payment: '💳',
      apiServices: '🔌',
    }
    return icons[category] || '📋'
  }

  const handleAddAll = async () => {
    for (const result of scanResults) {
      const newToken: Token = {
        id: uuidv4(),
        name: result.provider,
        provider: result.provider,
        token: result.token,
        category: result.category,
        createdAt: new Date().toISOString().split('T')[0],
        usedIn: [],
        icon: getCategoryIcon(result.category),
        source: result.source,
        history: [{ action: t('autoRecognized', lang), time: new Date().toLocaleString(lang) }],
      }
      await addToken(newToken)
    }
    showToast(lang === 'zh-CN' ? `已添加 ${scanResults.length} 个 Token` : `Added ${scanResults.length} tokens`, 'success')
    setScanResults([])
    closeAddModal()
  }

  const handleAddSingle = async (result: ExtractedToken) => {
    const newToken: Token = {
      id: uuidv4(),
      name: result.provider,
      provider: result.provider,
      token: result.token,
      category: result.category,
      createdAt: new Date().toISOString().split('T')[0],
      usedIn: [],
      icon: getCategoryIcon(result.category),
      source: result.source,
      history: [{ action: t('autoRecognized', lang), time: new Date().toLocaleString(lang) }],
    }
    await addToken(newToken)
    showToast(lang === 'zh-CN' ? '添加成功' : 'Added successfully', 'success')
    setScanResults((prev) => prev.filter((r) => r !== result))
    if (scanResults.length === 1) {
      closeAddModal()
    }
  }

  const handleDeleteResult = (index: number) => {
    setScanResults((prev) => prev.filter((_, i) => i !== index))
    if (editingIndex === index) {
      setEditingIndex(null)
    }
  }

  const handleStartEdit = (index: number, result: ExtractedToken) => {
    setEditingIndex(index)
    setEditForm({
      name: result.provider,
      provider: result.provider,
      token: result.token,
    })
  }

  const handleSaveEdit = (index: number) => {
    setScanResults((prev) =>
      prev.map((r, i) =>
        i === index
          ? { ...r, provider: editForm.name, token: editForm.token }
          : r
      )
    )
    setEditingIndex(null)
  }

  // Paste input view
  if (showPasteInput) {
    return (
      <div className="absolute inset-0 z-50 bg-bg-primary flex flex-col p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">{t('pasteClipboard', lang)}</h3>
          <button onClick={() => setShowPasteInput(false)} className="p-1 hover:bg-white/5 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-text-muted mb-4">{t('pasteInstruction', lang)}</p>
        <textarea
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder={t('pasteHere', lang)}
          className="flex-1 p-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm outline-none focus:border-accent-primary resize-none font-mono"
          autoFocus
        />
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => setShowPasteInput(false)}
            className="flex-1 h-10 bg-bg-tertiary rounded-lg text-sm hover:bg-white/5"
          >
            {t('cancel', lang)}
          </button>
          <button
            onClick={handlePasteSubmit}
            className="flex-1 h-10 bg-accent-primary rounded-lg text-sm text-white hover:bg-accent-primary/90"
          >
            {t('recognize', lang)}
          </button>
        </div>
      </div>
    )
  }

  // Manual form view
  if (showManualForm) {
    return (
      <div className="absolute inset-0 z-50 bg-bg-primary flex flex-col p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">{t('manualAddToken', lang)}</h3>
          <button onClick={() => setShowManualForm(false)} className="p-1 hover:bg-white/5 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto space-y-3">
          <input
            type="text"
            placeholder={`${t('name', lang)} (e.g. OpenAI)`}
            value={manualToken.name}
            onChange={(e) => setManualToken({ ...manualToken, name: e.target.value })}
            className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm outline-none focus:border-accent-primary"
          />
          <input
            type="text"
            placeholder={`${t('provider', lang)} (e.g. OpenAI)`}
            value={manualToken.provider}
            onChange={(e) => setManualToken({ ...manualToken, provider: e.target.value })}
            className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm outline-none focus:border-accent-primary"
          />
          <div className="relative">
            <input
              type={showToken ? 'text' : 'password'}
              placeholder={t('tokenValue', lang)}
              value={manualToken.token}
              onChange={(e) => setManualToken({ ...manualToken, token: e.target.value })}
              className="w-full h-10 pl-3 pr-10 bg-bg-tertiary border border-white/5 rounded-lg text-sm outline-none focus:border-accent-primary font-mono"
            />
            <button
              type="button"
              onClick={() => setShowToken(!showToken)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-white"
            >
              {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <select
            value={manualToken.category}
            onChange={(e) => setManualToken({ ...manualToken, category: e.target.value })}
            className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm outline-none focus:border-accent-primary"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {categoryNames[cat.name] || cat.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => setShowManualForm(false)}
            className="flex-1 h-10 bg-bg-tertiary rounded-lg text-sm hover:bg-white/5"
          >
            {t('back', lang)}
          </button>
          <button
            onClick={handleManualSubmit}
            className="flex-1 h-10 bg-accent-primary rounded-lg text-sm text-white hover:bg-accent-primary/90"
          >
            {t('add', lang)}
          </button>
        </div>
      </div>
    )
  }

  // Scan results view
  if (scanResults.length > 0) {
    return (
      <div className="absolute inset-0 z-50 bg-bg-primary flex flex-col p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">
            {t('recognizedTokens', lang).replace('{count}', String(scanResults.length))}
          </h3>
          <button onClick={() => setScanResults([])} className="p-1 hover:bg-white/5 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2">
          {scanResults.map((result, idx) => (
            <div key={idx} className="p-3 bg-bg-tertiary rounded-lg">
              {editingIndex === idx ? (
                // Edit mode
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    placeholder={t('name', lang)}
                    className="w-full h-8 px-2 bg-bg-primary border border-white/10 rounded text-sm"
                  />
                  <input
                    type="text"
                    value={editForm.token}
                    onChange={(e) => setEditForm({ ...editForm, token: e.target.value })}
                    placeholder={t('tokenValue', lang)}
                    className="w-full h-8 px-2 bg-bg-primary border border-white/10 rounded text-sm font-mono"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSaveEdit(idx)}
                      className="flex-1 py-1.5 bg-accent-primary rounded text-sm text-white"
                    >
                      {t('save', lang)}
                    </button>
                    <button
                      onClick={() => setEditingIndex(null)}
                      className="flex-1 py-1.5 bg-bg-primary rounded text-sm"
                    >
                      {t('cancel', lang)}
                    </button>
                  </div>
                </div>
              ) : (
                // View mode
                <>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{result.provider}</span>
                    <span className="text-xs text-text-muted">{result.source}</span>
                  </div>
                  <div className="text-xs text-text-muted font-mono truncate mb-3">
                    {result.token.substring(0, 40)}{result.token.length > 40 ? '...' : ''}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAddSingle(result)}
                      className="flex-1 py-1.5 bg-accent-primary/20 text-accent-primary rounded-lg text-sm hover:bg-accent-primary/30"
                    >
                      {t('add', lang)}
                    </button>
                    <button
                      onClick={() => handleStartEdit(idx, result)}
                      className="px-3 py-1.5 bg-white/5 rounded-lg text-sm hover:bg-white/10"
                      title={t('edit', lang)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteResult(idx)}
                      className="px-3 py-1.5 bg-accent-error/20 text-accent-error rounded-lg text-sm hover:bg-accent-error/30"
                      title={t('delete', lang)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        
        {scanResults.length > 1 && (
          <div className="mt-4 space-y-2">
            <button
              onClick={handleAddAll}
              className="w-full py-3 bg-accent-primary text-white rounded-xl font-medium hover:bg-accent-primary/90 flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              {t('saveAll', lang).replace('{count}', String(scanResults.length))}
            </button>
            <button
              onClick={() => setScanResults([])}
              className="w-full py-2 text-text-muted hover:text-white text-sm"
            >
              {t('cancel', lang)}
            </button>
          </div>
        )}
      </div>
    )
  }

  // Main add options
  const addOptions = [
    {
      id: 'clipboard',
      icon: Clipboard,
      label: t('fromClipboard', lang),
      description: t('fromClipboardDesc', lang),
      onClick: handleFromClipboard,
    },
    {
      id: 'file',
      icon: FileText,
      label: lang === 'zh-CN' ? '从文件扫描' : 'From File',
      description: lang === 'zh-CN' ? '从 .txt, .md, .env 文件识别 Token' : 'Scan tokens from .txt, .md, .env files',
      onClick: handleFromFile,
    },
    {
      id: 'manual',
      icon: Edit3,
      label: t('manualInput', lang),
      description: t('manualInputDesc', lang),
      onClick: () => setShowManualForm(true),
    },
  ]

  return (
    <div className="absolute inset-0 z-50 bg-bg-primary/95 backdrop-blur-sm flex flex-col p-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold">{t('addNewToken', lang)}</h3>
        <button onClick={closeAddModal} className="p-1 hover:bg-white/5 rounded-lg">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 space-y-3">
        {addOptions.map((option) => (
          <button
            key={option.id}
            onClick={option.onClick}
            disabled={false}
            className="w-full p-4 bg-white/5 hover:bg-accent-primary rounded-xl flex items-center gap-4 transition-colors text-left"
          >
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
              <option.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="font-medium">{option.label}</div>
              <div className="text-xs text-text-muted">{option.description}</div>
            </div>
          </button>
        ))}
      </div>
      
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.md,.env,text/plain"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  )
}
