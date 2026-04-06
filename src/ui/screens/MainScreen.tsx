import { Search, Plus, Settings, ChevronRight, Copy, Trash2, Edit3 } from 'lucide-react'
import { useState } from 'react'
import { useTokenStore } from '../../store'
import { Category } from '../../core/types'
import AddTokenModal from '../components/AddTokenModal'
import SettingsModal from '../components/SettingsModal'
import CategoryView from '../components/CategoryView'
import EditTokenModal from '../components/EditTokenModal'
import { t } from '../../core/i18n'
import { showToast } from '../components/Toast'

// Highlight matching text
const HighlightText = ({ text, query }: { text: string; query: string }) => {
  if (!query) return <>{text}</>

  const parts = text.split(new RegExp(`(${query})`, 'gi'))
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <span key={i} className="bg-accent-primary/30 text-accent-primary rounded px-0.5">{part}</span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

const CategorySection = ({ category, onClick, searchQuery }: { category: Category; onClick: () => void; searchQuery: string }) => {
  const lang = useTokenStore((state) => state.settings.language)

  const categoryNames: Record<string, string> = {
    aiModels: t('aiModels', lang),
    cloudServices: t('cloudServices', lang),
    devTools: t('devTools', lang),
    database: t('database', lang),
    communication: t('communication', lang),
    payment: t('payment', lang),
    apiServices: t('apiServices', lang),
  }

  return (
    <div className="mb-3">
      <div
        onClick={onClick}
        className="bg-bg-secondary/50 border border-white/5 rounded-xl px-4 py-4 flex items-center justify-between cursor-pointer hover:bg-bg-secondary transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center text-2xl">
            {category.icon}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-text-primary">
              <HighlightText text={categoryNames[category.name] || category.name} query={searchQuery} />
            </span>
            <span className="text-[10px] text-text-muted font-mono uppercase">
              {category.tokens.length} {t('tokens', lang)}
            </span>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-text-muted" />
      </div>
    </div>
  )
}

const TokenActionMenu = () => {
  const { isActionMenuOpen, actionMenuToken, closeActionMenu, deleteToken, openEditModal, settings, decryptTokenValue } = useTokenStore()
  const lang = settings.language

  if (!isActionMenuOpen || !actionMenuToken) return null

  const handleCopy = async () => {
    try {
      console.log('Copying token:', actionMenuToken.id, actionMenuToken.name)
      console.log('Token value:', actionMenuToken.token.substring(0, 100))
      const decryptedToken = await decryptTokenValue(actionMenuToken.token)
      console.log('Decrypted successfully, length:', decryptedToken.length)
      await navigator.clipboard.writeText(decryptedToken)
      showToast(lang === 'zh-CN' ? '已复制到剪贴板' : 'Copied to clipboard', 'success')
      closeActionMenu()
    } catch (err) {
      console.error('Copy error:', err)
      showToast(t('copyFailed', lang), 'error')
    }
  }

  const handleEdit = () => {
    // selectedToken is already set when openActionMenu was called
    closeActionMenu()
    openEditModal()
  }

  const handleDelete = () => {
    if (confirm(t('deleteConfirm', lang))) {
      deleteToken(actionMenuToken.id)
      showToast(lang === 'zh-CN' ? '已删除' : 'Deleted', 'success')
      closeActionMenu()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-xs mx-4 bg-bg-secondary border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 bg-accent-primary/20 rounded-xl flex items-center justify-center text-3xl mb-3">
            {actionMenuToken.icon}
          </div>
          <h3 className="text-lg font-bold">{actionMenuToken.name}</h3>
          <p className="text-xs text-text-muted">{actionMenuToken.provider}</p>
        </div>

        <div className="space-y-2">
          <button
            onClick={handleCopy}
            className="w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-accent-primary rounded-xl transition-colors"
          >
            <Copy className="w-5 h-5" />
            <span>{t('copyToken', lang)}</span>
          </button>

          <button
            onClick={handleEdit}
            className="w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
          >
            <Edit3 className="w-5 h-5" />
            <span>{t('edit', lang)}</span>
          </button>

          <button
            onClick={handleDelete}
            className="w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-accent-error rounded-xl transition-colors"
          >
            <Trash2 className="w-5 h-5" />
            <span>{t('delete', lang)}</span>
          </button>
        </div>

        <button
          onClick={closeActionMenu}
          className="w-full mt-4 py-3 text-sm text-text-muted hover:text-white transition-colors"
        >
          {t('cancel', lang)}
        </button>
      </div>
    </div>
  )
}

export default function MainScreen() {
  const { categories, searchQuery, setSearchQuery, openAddModal, openSettings, openCategoryView, openActionMenu, settings } = useTokenStore()
  const lang = settings.language

  // Flatten all tokens for search results
  const allTokens = categories.flatMap((cat) => 
    cat.tokens.map((token) => ({ ...token, categoryName: cat.name, categoryIcon: cat.icon }))
  )
  
  const filteredTokens = searchQuery
    ? allTokens.filter((token) =>
        token.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        token.provider.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : []

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="h-[60px] bg-bg-secondary/80 border-b border-white/5 px-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden bg-bg-tertiary">
          <img
            src={chrome.runtime.getURL('icons/icon128.png')}
            alt="TokenKeeper"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder={t('searchToken', lang)}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-3 bg-bg-tertiary/50 border border-white/5 rounded-lg text-sm outline-none focus:border-accent-primary/50"
          />
        </div>
        <button
          onClick={openSettings}
          className="w-8 h-8 flex items-center justify-center text-text-muted hover:text-white"
        >
          <Settings className="w-4 h-4" />
        </button>
        <button
          onClick={openAddModal}
          className="w-8 h-8 bg-accent-primary rounded-lg flex items-center justify-center hover:scale-105 transition-transform"
        >
          <Plus className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {searchQuery ? (
          // Search results - show matching tokens directly
          filteredTokens.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-text-muted">
              <div className="text-4xl mb-4">🔍</div>
              <p className="text-sm mb-2">{t('noSearchResults', lang)}</p>
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-accent-primary hover:underline"
              >
                {t('clearSearch', lang)}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTokens.map((token) => (
                <div
                  key={token.id}
                  onClick={() => openActionMenu(token)}
                  className="bg-bg-secondary/50 border border-white/5 rounded-xl px-4 py-3 flex items-center gap-3 cursor-pointer hover:bg-bg-secondary transition-colors"
                >
                  <span className="text-2xl">{token.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      <HighlightText text={token.name} query={searchQuery} />
                    </div>
                    <div className="text-xs text-text-muted">
                      <HighlightText text={token.provider} query={searchQuery} /> · {token.categoryIcon} {t(token.categoryName as any, lang)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          // Normal view - show categories
          categories.map((category) => (
            <CategorySection
              key={category.id}
              category={category}
              onClick={() => openCategoryView(category)}
              searchQuery={searchQuery}
            />
          ))
        )}
      </div>

      {/* Donate Banner */}
      <DonateBanner />

      <AddTokenModal />
      <TokenActionMenu />
      <SettingsModal />
      <CategoryView />
      <EditTokenModal />
    </div>
  )
}

// Donate Banner Component
const DonateBanner = () => {
  const [isVisible, setIsVisible] = useState(() => {
    const hidden = localStorage.getItem('tk_donate_hidden')
    return hidden !== 'true'
  })
  const [showQR, setShowQR] = useState(false)
  const lang = useTokenStore((state) => state.settings.language)

  if (!isVisible) return null

  return (
    <div className="border-t border-white/5 bg-bg-secondary">
      {showQR ? (
        <div className="p-3 text-center">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-secondary">
              {lang === 'zh-CN' ? '支持开发者' : 'Support the developer'}
            </span>
            <button
              onClick={() => setShowQR(false)}
              className="text-xs text-text-muted hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="bg-white p-2 rounded-lg inline-block">
            <img 
              src={chrome.runtime.getURL('images/buymeacoffee-qr.png')}
              alt="Buy Me a Coffee"
              className="w-28 h-28"
            />
          </div>
          <p className="text-xs text-text-muted mt-2">
            {lang === 'zh-CN' 
              ? '您的咖啡是我熬夜写代码的动力 ☕️✨' 
              : 'Your coffee fuels my late-night coding sessions ☕️✨'}
          </p>
        </div>
      ) : (
        <div className="px-4 py-2 flex items-center justify-between">
          <button
            onClick={() => setShowQR(true)}
            className="flex items-center gap-2 text-sm text-text-secondary hover:text-white"
          >
            <span>⛽</span>
            <span>{lang === 'zh-CN' ? '给开发者加油' : 'Fuel the developer'}</span>
          </button>
          <button
            onClick={() => {
              setIsVisible(false)
              localStorage.setItem('tk_donate_hidden', 'true')
            }}
            className="text-xs text-text-muted hover:text-white"
            title={lang === 'zh-CN' ? '不再显示' : 'Don\'t show again'}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
