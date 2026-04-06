import { useEffect, useState } from 'react'
import { StorageService } from '../../core/storage'
import { Settings } from '../../core/types'

export default function OptionsApp() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    StorageService.getSettings().then(setSettings)
  }, [])

  const handleSave = async () => {
    if (!settings) return
    await StorageService.setSettings(settings)
    setMessage('Settings saved')
    setTimeout(() => setMessage(''), 2000)
  }

  const handleExport = async () => {
    const categories = await StorageService.getCategories()
    const data = JSON.stringify(categories, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tokenkeeper-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string)
        await StorageService.setCategories(data)
        setMessage('Import successful')
        setTimeout(() => setMessage(''), 2000)
      } catch (err) {
        setMessage('Import failed: Invalid file format')
      }
    }
    reader.readAsText(file)
  }

  if (!settings) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/10 border-t-accent-primary rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold font-outfit mb-8">TokenKeeper Vault 设置</h1>

        {message && (
          <div className="mb-6 p-4 bg-accent-primary/20 text-accent-primary rounded-xl">
            {message}
          </div>
        )}

        <div className="space-y-6">
          {/* Auto Lock */}
          <div className="bg-bg-secondary rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">安全设置</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-text-muted mb-2">自动锁定时间（分钟）</label>
                <select
                  value={settings.autoLock}
                  onChange={(e) => setSettings({ ...settings, autoLock: Number(e.target.value) })}
                  className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg outline-none focus:border-accent-primary"
                >
                  <option value={1}>1 分钟</option>
                  <option value={5}>5 分钟</option>
                  <option value={10}>10 分钟</option>
                  <option value={30}>30 分钟</option>
                  <option value={0}>从不</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <span>启用通知</span>
                <button
                  onClick={() => setSettings({ ...settings, notifications: !settings.notifications })}
                  className={`w-12 h-6 rounded-full transition-colors ${settings.notifications ? 'bg-accent-primary' : 'bg-bg-tertiary'}`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${settings.notifications ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Language */}
          <div className="bg-bg-secondary rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">语言设置</h2>
            <select
              value={settings.language}
              onChange={(e) => setSettings({ ...settings, language: e.target.value as 'zh-CN' | 'en' })}
              className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg outline-none focus:border-accent-primary"
            >
              <option value="zh-CN">简体中文</option>
              <option value="en">English</option>
            </select>
          </div>

          {/* Backup */}
          <div className="bg-bg-secondary rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-4">备份与恢复</h2>
            <div className="space-y-4">
              <button
                onClick={handleExport}
                className="w-full py-3 bg-accent-primary/20 text-accent-primary rounded-lg hover:bg-accent-primary/30 transition-colors"
              >
                导出备份
              </button>

              <div>
                <label className="block w-full py-3 bg-bg-tertiary text-center rounded-lg cursor-pointer hover:bg-white/5 transition-colors">
                  导入备份
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-bg-secondary rounded-xl p-6 border border-accent-error/30">
            <h2 className="text-lg font-semibold mb-4 text-accent-error">Danger Zone</h2>
            <button
              onClick={async () => {
                if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
                  await StorageService.clearAll()
                  setMessage('All data cleared')
                }
              }}
              className="w-full py-3 bg-accent-error/20 text-accent-error rounded-lg hover:bg-accent-error/30 transition-colors"
            >
              Clear All Data
            </button>
          </div>

          <button
            onClick={handleSave}
            className="w-full py-4 bg-accent-primary text-white rounded-xl font-medium hover:bg-accent-primary/90 transition-colors"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  )
}
