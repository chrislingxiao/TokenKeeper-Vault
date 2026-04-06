import { X, Lock, Globe, Download, Upload, Clock, Bell, HelpCircle, KeyRound } from 'lucide-react'
import { useTokenStore } from '../../store'
import { useState, useRef } from 'react'
import { t } from '../../core/i18n'
import { StorageService } from '../../core/storage'

export default function SettingsModal() {
  const { isSettingsOpen, closeSettings, settings, updateSettings, lockApp, categories, importData, changePassword } = useTokenStore()
  const [activeTab, setActiveTab] = useState<'general' | 'security' | 'importexport'>('general')
  const [showImportHelp, setShowImportHelp] = useState(false)
  const [importPassword, setImportPassword] = useState('')
  const [pendingImportData, setPendingImportData] = useState<{ categories: any[]; settings: any } | null>(null)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [changePasswordError, setChangePasswordError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const lang = settings.language

  if (!isSettingsOpen) return null

  const handleExport = async () => {
    console.log('Exporting categories:', categories)
    // Get salt and password hash for import verification
    const salt = await StorageService.getEncryptionSalt()
    const passwordHash = await StorageService.getPasswordHash()
    const data = {
      categories,
      settings,
      salt: Array.from(salt), // Convert Uint8Array to array for JSON
      passwordHash,
      exportDate: new Date().toISOString(),
    }
    console.log('Export data:', data)
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    
    const url = URL.createObjectURL(blob)
    const filename = `tokenkeeper-backup-${new Date().toISOString().split('T')[0]}.json`
    
    try {
      await chrome.downloads.download({
        url: url,
        filename: filename,
        saveAs: true,
      })
    } catch (err) {
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
    }
    
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      console.log('Import file content:', text.substring(0, 500))
      const data = JSON.parse(text)
      console.log('Import data:', data)
      
      if (!data.categories || !Array.isArray(data.categories)) {
        console.error('Invalid data: missing categories', data)
        alert(t('importFailed', lang) + ' (missing categories)')
        return
      }
      
      if (confirm(t('importConfirm', lang))) {
        setPendingImportData(data)
      }
    } catch (err) {
      console.error('Import error:', err)
      alert(t('importFailed', lang) + ': ' + (err instanceof Error ? err.message : String(err)))
    }
    e.target.value = ''
  }

  const getLockTimeLabel = (minutes: number) => {
    if (minutes === 1) return `1 ${t('minute', lang)}`
    if (minutes === 60) return `1 ${t('hour', lang)}`
    return `${minutes} ${t('minutes', lang)}`
  }

  return (
    <div className="absolute inset-0 z-50 bg-bg-primary flex flex-col">
      {/* Header */}
      <div className="h-[60px] border-b border-white/5 px-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">{t('settings', lang)}</h2>
        <button onClick={closeSettings} className="p-1 hover:bg-white/5 rounded">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5">
        <button
          onClick={() => setActiveTab('general')}
          className={`flex-1 py-3 text-sm font-medium ${
            activeTab === 'general' ? 'text-accent-primary border-b-2 border-accent-primary' : 'text-text-muted'
          }`}
        >
          {t('general', lang)}
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`flex-1 py-3 text-sm font-medium ${
            activeTab === 'security' ? 'text-accent-primary border-b-2 border-accent-primary' : 'text-text-muted'
          }`}
        >
          {lang === 'zh-CN' ? '安全' : 'Security'}
        </button>
        <button
          onClick={() => setActiveTab('importexport')}
          className={`flex-1 py-3 text-sm font-medium ${
            activeTab === 'importexport' ? 'text-accent-primary border-b-2 border-accent-primary' : 'text-text-muted'
          }`}
        >
          {t('importExport', lang)}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'general' && (
          <div className="space-y-4">
            {/* Language */}
            <div className="p-4 bg-bg-secondary rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <Globe className="w-5 h-5 text-accent-primary" />
                <span className="font-medium">{t('language', lang)}</span>
              </div>
              <select
                value={settings.language}
                onChange={(e) => updateSettings({ language: e.target.value as 'zh-CN' | 'en' })}
                className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm"
              >
                <option value="zh-CN">简体中文</option>
                <option value="en">English</option>
              </select>
            </div>

            {/* Auto Lock */}
            <div className="p-4 bg-bg-secondary rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="w-5 h-5 text-accent-primary" />
                <span className="font-medium">{t('autoLock', lang)}</span>
              </div>
              <select
                value={settings.autoLock}
                onChange={(e) => updateSettings({ autoLock: parseInt(e.target.value) })}
                className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm"
              >
                <option value={1}>{getLockTimeLabel(1)}</option>
                <option value={5}>{getLockTimeLabel(5)}</option>
                <option value={10}>{getLockTimeLabel(10)}</option>
                <option value={30}>{getLockTimeLabel(30)}</option>
                <option value={60}>{getLockTimeLabel(60)}</option>
              </select>
            </div>

            {/* Notifications */}
            <div className="p-4 bg-bg-secondary rounded-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-accent-primary" />
                  <span className="font-medium">{t('notificationReminder', lang)}</span>
                </div>
                <button
                  onClick={() => updateSettings({ notifications: !settings.notifications })}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    settings.notifications ? 'bg-accent-primary' : 'bg-bg-tertiary'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full transition-transform ${
                      settings.notifications ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Lock Now */}
            <button
              onClick={() => {
                lockApp()
                closeSettings()
              }}
              className="w-full p-4 bg-accent-error/10 text-accent-error rounded-xl flex items-center gap-3 hover:bg-accent-error/20"
            >
              <Lock className="w-5 h-5" />
              <span className="font-medium">{t('lockNow', lang)}</span>
            </button>
          </div>
        )}
        
        {activeTab === 'security' && (
          <div className="space-y-4">
            {/* Change Password */}
            <div className="p-4 bg-bg-secondary rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <KeyRound className="w-5 h-5 text-accent-primary" />
                <span className="font-medium">{lang === 'zh-CN' ? '修改密码' : 'Change Password'}</span>
              </div>
              
              {showChangePassword ? (
                <div className="space-y-3">
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder={lang === 'zh-CN' ? '当前密码' : 'Current Password'}
                    className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm"
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={lang === 'zh-CN' ? '新密码' : 'New Password'}
                    className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm"
                  />
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder={lang === 'zh-CN' ? '确认新密码' : 'Confirm New Password'}
                    className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm"
                  />
                  {changePasswordError && (
                    <p className="text-xs text-accent-error">{changePasswordError}</p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowChangePassword(false)
                        setOldPassword('')
                        setNewPassword('')
                        setConfirmNewPassword('')
                        setChangePasswordError('')
                      }}
                      className="flex-1 py-2 bg-bg-tertiary rounded-lg text-sm"
                    >
                      {t('cancel', lang)}
                    </button>
                    <button
                      onClick={async () => {
                        if (newPassword !== confirmNewPassword) {
                          setChangePasswordError(lang === 'zh-CN' ? '新密码不匹配' : 'New passwords do not match')
                          return
                        }
                        if (newPassword.length < 12) {
                          setChangePasswordError(lang === 'zh-CN' ? '密码至少需要12个字符' : 'Password must be at least 12 characters')
                          return
                        }
                        try {
                          await changePassword(oldPassword, newPassword)
                          setShowChangePassword(false)
                          setOldPassword('')
                          setNewPassword('')
                          setConfirmNewPassword('')
                          setChangePasswordError('')
                          alert(lang === 'zh-CN' ? '密码修改成功' : 'Password changed successfully')
                        } catch (err) {
                          setChangePasswordError(lang === 'zh-CN' ? '密码修改失败：' + (err instanceof Error ? err.message : '未知错误') : 'Failed to change password: ' + (err instanceof Error ? err.message : 'Unknown error'))
                        }
                      }}
                      className="flex-1 py-2 bg-accent-primary text-white rounded-lg text-sm"
                    >
                      {t('save', lang)}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowChangePassword(true)}
                  className="w-full py-2 bg-bg-tertiary border border-white/10 rounded-lg text-sm hover:bg-white/5"
                >
                  {lang === 'zh-CN' ? '修改主密码' : 'Change Master Password'}
                </button>
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'importexport' && (
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />

            {/* Export */}
            <div className="p-4 bg-bg-secondary rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <Download className="w-5 h-5 text-accent-primary" />
                <span className="font-medium">{t('exportData', lang)}</span>
              </div>
              <p className="text-sm text-text-muted mb-3">
                {t('exportDesc', lang)}
              </p>
              <button
                onClick={handleExport}
                className="w-full py-2 bg-accent-primary text-white rounded-lg text-sm"
              >
                {t('exportBackup', lang)}
              </button>
            </div>

            {/* Import */}
            <div className="p-4 bg-bg-secondary rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <Upload className="w-5 h-5 text-accent-primary" />
                <span className="font-medium">{t('importData', lang)}</span>
              </div>
              <p className="text-sm text-text-muted mb-3">
                {t('importDesc', lang)}
              </p>
              
              {pendingImportData ? (
                <div className="space-y-3">
                  <div className="bg-accent-primary/10 border border-accent-primary/30 rounded-lg p-3">
                    <p className="text-sm text-accent-primary font-medium mb-1">
                      ⚠️ {lang === 'zh-CN' ? '重要提示' : 'Important'}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {t('importPasswordHint', lang)}
                    </p>
                  </div>
                  <input
                    type="password"
                    value={importPassword}
                    onChange={(e) => setImportPassword(e.target.value)}
                    placeholder={lang === 'zh-CN' ? '输入原密码' : 'Enter original password'}
                    className="w-full h-10 px-3 bg-bg-tertiary border border-white/5 rounded-lg text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setPendingImportData(null)
                        setImportPassword('')
                      }}
                      className="flex-1 py-2 bg-bg-tertiary rounded-lg text-sm"
                    >
                      {t('cancel', lang)}
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          await importData(pendingImportData, importPassword)
                          setPendingImportData(null)
                          setImportPassword('')
                          alert(t('importSuccess', lang))
                        } catch (err) {
                          alert(t('importFailed', lang) + ': ' + (err instanceof Error ? err.message : String(err)))
                        }
                      }}
                      disabled={!importPassword}
                      className="flex-1 py-2 bg-accent-primary text-white rounded-lg text-sm disabled:opacity-50"
                    >
                      {t('import', lang)}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleImportClick}
                  className="w-full py-2 bg-bg-tertiary border border-white/10 rounded-lg text-sm hover:bg-white/5"
                >
                  {t('selectBackupFile', lang)}
                </button>
              )}
              
              {/* Import Help */}
              <button
                onClick={() => setShowImportHelp(!showImportHelp)}
                className="mt-3 flex items-center gap-1 text-xs text-text-muted hover:text-white"
              >
                <HelpCircle className="w-3 h-3" />
                {t('importHelpTitle', lang)}
              </button>
              
              {showImportHelp && (
                <div className="mt-3 p-3 bg-bg-tertiary rounded-lg text-xs text-text-muted space-y-2">
                  <p><strong>{t('importHelpAdd', lang).split('：')[0]}：</strong></p>
                  <p>{t('importHelpAdd', lang).split('：')[1]}</p>
                  <p className="mt-2"><strong>{t('importHelpImport', lang).split('：')[0]}：</strong></p>
                  <p>{t('importHelpImport', lang).split('：')[1]}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
