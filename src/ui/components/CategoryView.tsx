import { ChevronLeft, MoreVertical, Trash2, X, Check } from 'lucide-react'
import { useTokenStore } from '../../store'
import { t } from '../../core/i18n'
import { Token } from '../../core/types'
import { useShallow } from 'zustand/shallow'
import { useState } from 'react'
import { showToast } from './Toast'

const TokenItem = ({ 
  token, 
  isSelected, 
  onSelect,
  isBatchMode 
}: { 
  token: Token
  isSelected: boolean
  onSelect: (selected: boolean) => void
  isBatchMode: boolean
}) => {
  const { openActionMenu } = useTokenStore()

  return (
    <div 
      className={`px-4 py-3 flex items-center gap-3 cursor-pointer hover:bg-white/5 transition-colors border-b border-white/5 last:border-0 ${
        isSelected ? 'bg-accent-primary/10' : ''
      }`}
      onClick={() => isBatchMode && onSelect(!isSelected)}
    >
      {isBatchMode && (
        <div className={`w-5 h-5 rounded border flex items-center justify-center ${
          isSelected ? 'bg-accent-primary border-accent-primary' : 'border-white/30'
        }`}>
          {isSelected && <Check className="w-3 h-3 text-white" />}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-lg">{token.icon}</span>
          <span className="text-sm text-text-primary font-medium truncate">{token.name}</span>
        </div>
        <div className="mt-1 text-xs text-text-muted">
          {token.provider} · {token.createdAt}
        </div>
      </div>
      {!isBatchMode && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            openActionMenu(token)
          }}
          className="p-2 rounded-lg hover:bg-white/10"
        >
          <MoreVertical className="w-4 h-4 text-text-muted" />
        </button>
      )}
    </div>
  )
}

export default function CategoryView() {
  const { 
    isCategoryViewOpen, 
    selectedCategoryForView, 
    closeCategoryView, 
    lang, 
    categories,
    deleteToken,
    updateToken 
  } = useTokenStore(
    useShallow((state) => ({
      isCategoryViewOpen: state.isCategoryViewOpen,
      selectedCategoryForView: state.selectedCategoryForView,
      closeCategoryView: state.closeCategoryView,
      lang: state.settings.language,
      categories: state.categories,
      deleteToken: state.deleteToken,
      updateToken: state.updateToken,
    }))
  )
  
  const [isBatchMode, setIsBatchMode] = useState(false)
  const [selectedTokens, setSelectedTokens] = useState<Set<string>>(new Set())
  const [showMoveMenu, setShowMoveMenu] = useState(false)

  if (!isCategoryViewOpen || !selectedCategoryForView) return null

  // Get fresh category data from store to reflect deletions/updates
  const currentCategory = categories.find(c => c.id === selectedCategoryForView.id) || selectedCategoryForView

  const categoryNames: Record<string, string> = {
    aiModels: t('aiModels', lang),
    cloudServices: t('cloudServices', lang),
    devTools: t('devTools', lang),
    database: t('database', lang),
    communication: t('communication', lang),
    payment: t('payment', lang),
    apiServices: t('apiServices', lang),
  }

  const handleSelect = (tokenId: string, selected: boolean) => {
    const newSelected = new Set(selectedTokens)
    if (selected) {
      newSelected.add(tokenId)
    } else {
      newSelected.delete(tokenId)
    }
    setSelectedTokens(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedTokens.size === currentCategory.tokens.length) {
      setSelectedTokens(new Set())
    } else {
      setSelectedTokens(new Set(currentCategory.tokens.map(t => t.id)))
    }
  }

  const handleBatchDelete = async () => {
    if (confirm(t('deleteConfirm', lang))) {
      // Copy selected tokens to array before async operations
      const tokensToDelete = Array.from(selectedTokens)
      // Delete all tokens
      for (const id of tokensToDelete) {
        await deleteToken(id)
      }
      showToast(lang === 'zh-CN' ? `已删除 ${tokensToDelete.length} 个 Token` : `Deleted ${tokensToDelete.length} tokens`, 'success')
      setIsBatchMode(false)
      setSelectedTokens(new Set())
    }
  }

  const handleBatchMove = async (targetCategoryId: string) => {
    const targetCategory = categories.find(c => c.id === targetCategoryId || c.name === targetCategoryId)
    if (!targetCategory) return
    
    // Update each selected token's category
    for (const tokenId of selectedTokens) {
      const token = currentCategory.tokens.find(t => t.id === tokenId)
      if (token) {
        await updateToken(tokenId, { category: targetCategory.name })
      }
    }
    
    showToast(lang === 'zh-CN' ? `已移动 ${selectedTokens.size} 个 Token 到 ${categoryNames[targetCategory.name] || targetCategory.name}` : `Moved ${selectedTokens.size} tokens to ${targetCategory.name}`, 'success')
    setIsBatchMode(false)
    setSelectedTokens(new Set())
  }

  const handleCancelBatch = () => {
    setIsBatchMode(false)
    setSelectedTokens(new Set())
    setShowMoveMenu(false)
  }

  return (
    <div className="absolute inset-0 z-40 bg-bg-primary flex flex-col">
      {/* Header */}
      <div className="h-[60px] border-b border-white/5 px-4 flex items-center gap-3">
        <button onClick={isBatchMode ? handleCancelBatch : closeCategoryView} className="p-1 hover:bg-white/5 rounded">
          {isBatchMode ? <X className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
        <div className="flex-1">
          <h2 className="font-bold flex items-center gap-2">
            <span className="text-xl">{currentCategory.icon}</span>
            {categoryNames[currentCategory.name] || currentCategory.name}
          </h2>
          <p className="text-xs text-text-muted">
            {isBatchMode 
              ? `${selectedTokens.size} / ${currentCategory.tokens.length} ${t('tokens', lang)}`
              : `${currentCategory.tokens.length} ${t('tokens', lang)}`
            }
          </p>
        </div>
        {currentCategory.tokens.length > 0 && !isBatchMode && (
          <button 
            onClick={() => setIsBatchMode(true)}
            className="text-xs text-accent-primary hover:underline"
          >
            {lang === 'zh-CN' ? '多选' : 'Select'}
          </button>
        )}
      </div>

      {/* Batch Actions */}
      {isBatchMode && (
        <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
          <button 
            onClick={handleSelectAll}
            className="text-sm text-accent-primary hover:underline"
          >
            {selectedTokens.size === currentCategory.tokens.length 
              ? (lang === 'zh-CN' ? '取消全选' : 'Deselect All')
              : (lang === 'zh-CN' ? '全选' : 'Select All')
            }
          </button>
          {selectedTokens.size > 0 && (
            <div className="flex items-center gap-3">
              {/* Move dropdown */}
              <div className="relative">
                <button 
                  onClick={() => setShowMoveMenu(!showMoveMenu)}
                  className="flex items-center gap-1 text-sm text-accent-primary hover:underline"
                >
                  {lang === 'zh-CN' ? '移动' : 'Move'}
                </button>
                {showMoveMenu && (
                  <div className="absolute right-0 top-full mt-1 bg-bg-secondary border border-white/10 rounded-lg py-1 min-w-[140px] z-50">
                    {categories
                      .filter(c => c.id !== currentCategory.id)
                      .map(cat => (
                        <button
                          key={cat.id}
                          onClick={() => {
                            handleBatchMove(cat.name)
                            setShowMoveMenu(false)
                          }}
                          className="w-full px-3 py-2 text-left text-sm hover:bg-white/5 flex items-center gap-2"
                        >
                          <span>{cat.icon}</span>
                          <span>{categoryNames[cat.name] || cat.name}</span>
                        </button>
                      ))}
                  </div>
                )}
              </div>
              <button 
                onClick={handleBatchDelete}
                className="flex items-center gap-1 text-sm text-accent-error hover:underline"
              >
                <Trash2 className="w-4 h-4" />
                {lang === 'zh-CN' ? '删除' : 'Delete'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Token List */}
      <div className="flex-1 overflow-y-auto">
        {currentCategory.tokens.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-text-muted">
            <span className="text-4xl mb-2">🔑</span>
            <p>{t('noTokensInVault', lang)}</p>
          </div>
        ) : (
          currentCategory.tokens.map((token) => (
            <TokenItem 
              key={token.id} 
              token={token} 
              isSelected={selectedTokens.has(token.id)}
              onSelect={(selected) => handleSelect(token.id, selected)}
              isBatchMode={isBatchMode}
            />
          ))
        )}
      </div>
    </div>
  )
}
