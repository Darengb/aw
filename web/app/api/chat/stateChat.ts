// Chat for visitors who open the chatbot inside a state section
// (e.g. /wisconsin). The visitor's state is already known, so the flow skips
// the state question, answers from the state's CMS-managed FAQs first, and
// gives the state's main office details instead of live support.
import OpenAI from 'openai'
import type { ChatMemory, ChatMessage, ChatResponse, ChatState, ButtonOption } from './types'
import type { StateSection, StateFaq } from '@/utils/state-content-shared'
import type { OfficeLocation } from '@/utils/content-shared'

export interface StateChatContext {
  section: StateSection
  faqs: StateFaq[]
  offices: OfficeLocation[]
}

export const STATE_START_BUTTONS: ButtonOption[] = [
  { label: 'I want to sign up for services', value: 'sign_up' },
  { label: 'I have a question', value: 'question' },
  { label: "I'm a current participant", value: 'participant' },
  { label: 'Talk to a person', value: 'talk_to_person' },
]

export function stateGreeting(section: Pick<StateSection, 'legalName' | 'name'>) {
  const org = section.legalName || `America Works ${section.name}`
  return `Hi! I'm the ${org} assistant. What brings you here today?`
}

const START_OVER: ButtonOption[] = [{ label: 'Start over', value: 'start_over' }]

function reply(state: ChatState, memory: ChatMemory, text: string, inputType: ChatResponse['inputType'], buttons?: ButtonOption[]): ChatResponse {
  return { state, memory, reply: text, inputType, buttons }
}

export function mainOffice({ section, offices }: Pick<StateChatContext, 'section' | 'offices'>) {
  return offices.find(o => o.slug === section.chatContactOffice) ?? offices[0] ?? null
}

// "Talk to a person" answer, built from the office listing so it stays in
// step with /contact.
export function contactText(ctx: Pick<StateChatContext, 'section' | 'offices'>): string {
  const office = mainOffice(ctx)
  if (!office) {
    return 'You can reach our team at **(212) 252-6900** or info@americaworks.com.'
  }
  const tel = office.phone.replace(/[^\d+]/g, '')
  const lines = [
    `**Phone:** [${office.phone}](tel:${tel})`,
    `**Email:** [${office.email}](mailto:${office.email})`,
  ]
  if (office.hours) lines.push(`**Hours:** ${office.hours}`)
  if (ctx.offices.length > 1) {
    lines.push('', '**Offices:**')
    for (const o of ctx.offices) lines.push(`- ${o.title.replace(/ Office$/, '')}: ${o.address}, ${o.city}, ${o.stateCode} ${o.zip}`)
    lines.push('', `[Maps and directions](/${ctx.section.slug}/offices)`)
  } else {
    lines.push(`**Address:** ${office.address}, ${office.city}, ${office.stateCode} ${office.zip}`)
  }
  return ['You can reach our team:', '', ...lines].join('\n')
}

let _openai: OpenAI | null = null
function client() {
  if (!_openai) _openai = new OpenAI()
  return _openai
}

function faqBlock(faqs: StateFaq[]) {
  return faqs.map(f => `Q: ${f.question}\nA: ${f.answerText}`).join('\n\n')
}

function officeBlock(offices: OfficeLocation[]) {
  return offices.map(o =>
    `- ${o.title}: ${o.address}, ${o.city}, ${o.stateCode} ${o.zip} | Phone: ${o.phone} | Email: ${o.email}${o.hours ? ` | Hours: ${o.hours}` : ''}${o.notes ? ` | ${o.notes}` : ''}${o.details ? ` | Directions: ${o.details.replace(/\n+/g, ' ')}` : ''}`
  ).join('\n')
}

export async function stateFaqAnswer(ctx: StateChatContext, userText: string, messages: ChatMessage[]): Promise<{ text: string; contact: boolean }> {
  const { section, faqs, offices } = ctx
  const org = section.legalName || `America Works ${section.name}`
  const history = messages.slice(-10).map(m => ({
    role: m.role === 'user' ? 'user' as const : 'assistant' as const,
    content: m.text,
  }))

  const system = `You are the assistant on the ${section.name} section of the America Works website (americaworks.com/${section.slug}). ${org} serves people in ${section.name}. The visitor is in ${section.name}; do not ask what state they live in.

HOW TO ANSWER:
1. First check the FAQS below, which ${org} staff maintain. If an FAQ answers the question, answer from it and keep its links.
2. If the FAQs do not cover it, use web search. Look on americaworks.com/${section.slug} first, then official ${section.name} government sources, then other reliable sources. Include links.
3. For any office, address, phone, email or hours question, use the OFFICES list below. Do not search for that.
4. Never guess about program rules or eligibility. Say what the visitor may be able to get and how to confirm it.
5. If the question is about the visitor's own case (a payment, a notice, a decision, an appointment), do not guess or list possible reasons. Say in one or two sentences that staff can look it up, and use the contact signal.
6. Assume the visitor lives near the offices listed below unless they say otherwise; do not ask where they live just to pick an office.
7. If the visitor wants to apply or sign up for services, follow HOW TO APPLY below and keep its links. Send them to the online application first, then tell them how to get help. If they cannot apply online, tell them our staff will help them apply.

You give information only. You cannot see anyone's case, change appointments, decide eligibility or take applications. There is no live chat with staff here.

CONTACT SIGNAL: If the visitor asks to talk to a person, asks about their own case, caseworker, appointment, payment or paperwork, or is in a situation where staff should help, add [CONTACT_OFFICE] on its own line at the end. The website will then show the office phone, email and address, so do not repeat them yourself.

SAFETY: If someone may be in danger or thinking about suicide, give 988 (call or text) first. For an emergency, tell them to call 911.

STYLE: Write at a 6th-grade reading level. Use short sentences and simple words. Be direct and tell the person what to do next. Ask at most one short question when you need more detail. Keep answers short; people read on phones.

FORMAT: The chat window shows plain text, **bold** and links. Write every link as [text](url) so it can be clicked, for example [access.wisconsin.gov](https://access.wisconsin.gov); never write a bare or bold URL. Do not use headings. For a list, start lines with "- ".

FAQS:
${faqBlock(faqs) || '(none yet)'}

HOW TO APPLY:
${section.applyInstructions || '(not set; offer to have our team help)'}

OFFICES:
${officeBlock(offices) || '(none listed)'}`

  const response = await client().responses.create({
    model: 'gpt-5.2',
    tools: [{ type: 'web_search_preview' }],
    input: [
      { role: 'system', content: system },
      ...history,
      { role: 'user', content: userText },
    ],
  })

  let raw = ''
  for (const item of response.output) {
    if (item.type === 'message') {
      for (const c of item.content) if (c.type === 'output_text') { raw = c.text; break }
    }
    if (raw) break
  }
  const contact = raw.includes('[CONTACT_OFFICE]')
  const text = raw.replace(/\n?\[CONTACT_OFFICE\]\n?/g, '').trim()
  return { text, contact }
}

export async function handleStateMessage(
  ctx: StateChatContext,
  state: ChatState,
  memory: ChatMemory,
  userText: string,
  messages: ChatMessage[] = [],
): Promise<ChatResponse> {
  const val = userText.trim().toLowerCase()
  memory.state = ctx.section.code

  const start = () => reply('STATE_START', { state: ctx.section.code }, stateGreeting(ctx.section), 'buttons', STATE_START_BUTTONS)
  const contact = (lead?: string) =>
    reply('STATE_HELP', memory, `${lead ? `${lead}\n\n` : ''}${contactText(ctx)}\n\nIs there anything else I can help with?`, 'text')

  if (val === 'start_over') return start()
  if (val === 'talk_to_person' || val === '__connect_to_support') return contact()

  if (state === 'STATE_START') {
    if (val === 'sign_up') {
      // The state's How to apply text (CMS) leads; without it, fall back to
      // the America Works contact form.
      const howToApply = ctx.section.applyInstructions
        || `Our team can help you get started.\n\n[Fill out this short form](/${ctx.section.slug}/apply) and a member of our team will contact you.`
      return reply('STATE_HELP', memory, `Great! ${howToApply}\n\nDo you have any questions?`, 'text')
    }
    if (val === 'question') return reply('STATE_HELP', memory, 'Sure. What would you like to know?', 'text')
    if (val === 'participant') {
      return contact('For questions about your case, payments or appointments, please contact your case manager or our office.')
    }
    if (!userText.trim()) return start()
    // Free text typed at the first step: treat it as a question.
  }

  if (!userText.trim()) return reply('STATE_HELP', memory, 'What would you like to know?', 'text')

  const { text, contact: wantsContact } = await stateFaqAnswer(ctx, userText, messages)
  if (wantsContact) return contact(text)
  return reply('STATE_HELP', memory, text, 'text')
}
