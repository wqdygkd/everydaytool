import type { WebContents } from 'electron'
// 邮箱 webview 只留在 Outlook / 微软登录域。邮件里的链接不能把同一分区带到任意网站。
import path from 'node:path'
import { app } from 'electron'
import { logger } from '../../../../backend/utils/logger.ts'
import { isAllowedOutlookNavigation } from '../../shared/outlook-register.ts'

const guarded = new WeakSet<WebContents>()

function isOutlookGuest(contents: WebContents): boolean {
  const storagePath = contents.session.storagePath
  if (!storagePath) return false
  const base = path.basename(storagePath)
  return base === 'outlook-register' || base.startsWith('outlook-register-')
}

function blockForeign(event: Electron.Event, url: string): void {
  if (isAllowedOutlookNavigation(url)) return
  event.preventDefault()
  logger.warn('Blocked outlook webview navigation', { url })
}

function attachGuards(guest: WebContents): void {
  if (guarded.has(guest)) return
  guarded.add(guest)

  const onNavigate = (event: Electron.Event, url: string) => {
    blockForeign(event, url)
  }
  const onRedirect = (event: Electron.Event, url: string, _isInPlace: boolean, isMainFrame: boolean) => {
    if (!isMainFrame) return
    blockForeign(event, url)
  }

  guest.on('will-navigate', onNavigate)
  guest.on('will-redirect', onRedirect)
  guest.setWindowOpenHandler(() => ({ action: 'deny' }))
  guest.once('destroyed', () => {
    guest.removeListener('will-navigate', onNavigate)
    guest.removeListener('will-redirect', onRedirect)
  })
}

export function installOutlookGuestGuards(): void {
  app.on('web-contents-created', (_event, contents) => {
    if (contents.getType() !== 'webview') return
    if (!isOutlookGuest(contents)) return
    attachGuards(contents)
  })
}
