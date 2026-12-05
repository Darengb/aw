import { NextResponse } from 'next/server'
import type { ChatRequest } from './types'
import { handleMessage } from './handleMessage'
import { createThread, postReply } from '@/lib/teams/graph'
import { sendThrottledTeamsAuthAlert } from '@/lib/teams/alert'
import { handleStateMessage, contactText, type StateChatContext } from './stateChat'
import { getStateSection, getStateFaqs, getStateOffices } from '@/utils/state-content'

async function loadStateContext(slug: unknown): Promise<StateChatContext | null> {
  if (typeof slug !== 'string' || !slug) return null
  const section = await getStateSection(slug)
  if (!section) return null
  return { section, faqs: await getStateFaqs(slug), offices: getStateOffices(section.code) }
}

export async function POST(request: Request) {
  let stateCtx: StateChatContext | null = null
  try {
    const body = (await request.json()) as ChatRequest
    const { state, memory, userText, messages } = body

    if (!state || typeof userText !== 'string') {
      return NextResponse.json(
        { error: 'Invalid request: state and userText required' },
        { status: 400 }
      )
    }

    // Chat opened inside a state section: FAQ-first answers, no live support.
    stateCtx = await loadStateContext(body.stateSection)
    if (stateCtx) {
      return NextResponse.json(await handleStateMessage(stateCtx, state, memory ?? {}, userText, messages ?? []))
    }

    // If already in LIVE_SUPPORT and user is typing (not starting over),
    // forward the message to Teams and return immediately
    if (state === 'LIVE_SUPPORT' && userText.trim().toLowerCase() !== 'start_over' && userText.trim()) {
      try {
        if (memory?.rootMessageId) {
          await postReply(memory.rootMessageId, 'User', userText)
        }
      } catch (err) {
        console.error('[Teams postReply error]', err)
      }
      return NextResponse.json({
        state: 'LIVE_SUPPORT',
        memory,
        reply: '',
        inputType: 'text',
        isLiveSupport: true,
      })
    }

    const response = await handleMessage(state, memory ?? {}, userText, messages ?? [])

    // If we just transitioned into LIVE_SUPPORT, create the Teams thread
    if (response.state === 'LIVE_SUPPORT' && state !== 'LIVE_SUPPORT') {
      try {
        const conversationId = crypto.randomUUID()
        // Include the triggering message in the transcript (skip internal triggers)
        const fullMessages = userText === '__connect_to_support'
          ? (messages ?? [])
          : [...(messages ?? []), { role: 'user' as const, text: userText }]
        const rootMessageId = await createThread(conversationId, fullMessages, response.memory)
        response.memory.conversationId = conversationId
        response.memory.rootMessageId = rootMessageId
        response.isLiveSupport = true
      } catch (err) {
        console.error('[Teams createThread error]', err)
        const message = err instanceof Error ? err.message : String(err)
        await sendThrottledTeamsAuthAlert(`A visitor asked for live support and the handoff failed: ${message.slice(0, 300)}`)
        // Fallback: show contact info instead of crashing
        response.reply = "I wasn't able to connect you to live support right now. Please call us directly at (212) 252-6900 or email CPINFO@AMERICAWORKS.COM."
        response.state = 'DONE'
        response.inputType = 'none'
      }
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('[chat API error]', error)

    if (stateCtx) {
      return NextResponse.json({
        state: 'STATE_HELP',
        memory: { state: stateCtx.section.code },
        reply: `I'm having trouble right now. Please try again in a moment.\n\n${contactText(stateCtx)}`,
        inputType: 'text',
      })
    }

    return NextResponse.json({
      state: 'DONE',
      memory: {},
      reply: "I'm having trouble right now. Please try again, or contact us directly at (212) 252-6900.",
      inputType: 'buttons',
      buttons: [{ label: 'Start over', value: 'start_over' }],
    })
  }
}
