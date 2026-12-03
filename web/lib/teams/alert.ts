import { redis } from './redis'

/**
 * Send an operational alert when the Teams connection breaks.
 *
 * Alerts cannot go through the Teams Graph connection itself, because that
 * connection is what has failed. Instead they post to an optional webhook
 * (for example a Teams Workflows "post to a channel when a webhook request is
 * received" URL). Set TEAMS_ALERT_WEBHOOK_URL in Vercel to enable it. When it
 * is unset, the alert is only logged.
 */
export async function sendTeamsAuthAlert(message: string): Promise<void> {
  const text = `Website live chat: the Teams connection is failing, so chat users cannot reach staff. ${message} To reconnect, sign in at https://www.americaworks.com/api/chat/teams-auth with the website chatbot account.`
  console.error('[Teams auth alert]', text)

  const url = process.env.TEAMS_ALERT_WEBHOOK_URL
  if (!url) return

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (!res.ok) {
      console.error('[Teams auth alert] webhook returned', res.status)
    }
  } catch (err) {
    console.error('[Teams auth alert] webhook request failed', err)
  }
}

/**
 * Same alert, but at most once per 24 hours, for failures on the live chat
 * path where every visitor who asks for a person would otherwise trigger one.
 */
export async function sendThrottledTeamsAuthAlert(message: string): Promise<void> {
  try {
    const first = await redis.set('teams:auth_alert_sent', Date.now(), { nx: true, ex: 24 * 60 * 60 })
    if (first !== 'OK') return
  } catch (err) {
    console.error('[Teams auth alert] throttle check failed', err)
  }
  await sendTeamsAuthAlert(message)
}
