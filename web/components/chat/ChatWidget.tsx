'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { MessageCircle, X, RotateCcw } from 'lucide-react'
import type { ChatState, ChatMemory, InputType, ButtonOption, FormField } from '@/app/api/chat/types'
import type { StateSectionRef } from '@/utils/state-content-shared'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'

interface Message {
  role: 'bot' | 'user'
  text: string
}

interface PersistedChat {
  chatState: ChatState
  memory: ChatMemory
  messages: Message[]
  currentInputType: InputType
  currentButtons?: ButtonOption[]
  currentFormFields?: FormField[]
}

const STORAGE_KEY = 'aw-chat'

const INITIAL_BUTTONS: ButtonOption[] = [
  { label: 'Yes', value: 'yes' },
  { label: 'No', value: 'no' },
  { label: 'Not sure', value: 'not_sure' },
]

const NATIONAL_GREETING = 'Hi! I am here to help you. Before we start, I have a quick question: **Have you ever received services from America Works?**'

// Opening menu when chat is opened inside a state section. Mirrors
// STATE_START_BUTTONS / stateGreeting in app/api/chat/stateChat.ts.
const STATE_BUTTONS: ButtonOption[] = [
  { label: 'I want to sign up for services', value: 'sign_up' },
  { label: 'I have a question', value: 'question' },
  { label: "I'm a current participant", value: 'participant' },
  { label: 'Talk to a person', value: 'talk_to_person' },
]

function initialChat(section?: StateSectionRef | null) {
  if (section) {
    const org = section.legalName || `America Works ${section.name}`
    return {
      chatState: 'STATE_START' as ChatState,
      text: `Hi! I'm the ${org} assistant. What brings you here today?`,
      buttons: STATE_BUTTONS,
    }
  }
  return { chatState: 'ASK_SERVED_BEFORE' as ChatState, text: NATIONAL_GREETING, buttons: INITIAL_BUTTONS }
}

function getPlaceholder(chatState: ChatState, memory?: ChatMemory): string {
  if (chatState === 'ASK_STATE') return 'Type your state (e.g. New York)...'
  if (chatState === 'LIVE_SUPPORT') return 'Type a message to the support team...'
  if (chatState === 'AFTER_HOURS_CONTACT_VALUE') {
    return memory?.contactMethod === 'email' ? 'name@example.com' : '(555) 555-5555'
  }
  if (chatState === 'AFTER_HOURS_NAME') return 'Your name'
  if (chatState === 'AFTER_HOURS_QUESTION') return 'What would you like to ask?'
  return 'Type your message...'
}

export default function ChatWidget({ stateSection = null }: { stateSection?: StateSectionRef | null }) {
  const initial = initialChat(stateSection)
  // Each state section keeps its own conversation, separate from the national one.
  const storageKey = stateSection ? `${STORAGE_KEY}:${stateSection.slug}` : STORAGE_KEY
  const [isOpen, setIsOpen] = useState(false)
  const [chatState, setChatState] = useState<ChatState>(initial.chatState)
  const [memory, setMemory] = useState<ChatMemory>({})
  const [messages, setMessages] = useState<Message[]>([{ role: 'bot', text: initial.text }])
  const [currentInputType, setCurrentInputType] = useState<InputType>('buttons')
  const [currentButtons, setCurrentButtons] = useState<ButtonOption[] | undefined>(initial.buttons)
  const [currentFormFields, setCurrentFormFields] = useState<FormField[] | undefined>()
  const [offerConnect, setOfferConnect] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  // Which storage key the current state was restored from. Saving waits until
  // it matches, so switching sections never writes one chat under another key.
  const [hydratedFor, setHydratedFor] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const lastPollTimeRef = useRef<string>(new Date().toISOString())

  const resetChat = useCallback(() => {
    const start = initialChat(stateSection)
    setChatState(start.chatState)
    setMemory({})
    setMessages([{ role: 'bot', text: start.text }])
    setCurrentInputType('buttons')
    setCurrentButtons(start.buttons)
    setCurrentFormFields(undefined)
    setOfferConnect(false)
  }, [stateSection])

  // Restore from sessionStorage on mount, and again when moving between the
  // national site and a state section (each has its own saved conversation).
  useEffect(() => {
    resetChat()
    try {
      const saved = sessionStorage.getItem(storageKey)
      if (saved) {
        const data: PersistedChat = JSON.parse(saved)
        setChatState(data.chatState)
        setMemory(data.memory)
        setMessages(data.messages)
        setCurrentInputType(data.currentInputType)
        setCurrentButtons(data.currentButtons)
        setCurrentFormFields(data.currentFormFields)
      }
    } catch {
      // Ignore parse errors
    }
    setHydratedFor(storageKey)
    // storageKey already changes whenever the section changes; listing
    // resetChat too would reset the chat on every parent re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey])

  // Persist to sessionStorage on state change
  useEffect(() => {
    if (hydratedFor !== storageKey) return
    try {
      const data: PersistedChat = {
        chatState,
        memory,
        messages,
        currentInputType,
        currentButtons,
        currentFormFields,
      }
      sessionStorage.setItem(storageKey, JSON.stringify(data))
    } catch {
      // Ignore storage errors
    }
  }, [hydratedFor, storageKey, chatState, memory, messages, currentInputType, currentButtons, currentFormFields])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // Lock body scroll on mobile when open
  useEffect(() => {
    if (isOpen && window.innerWidth < 640) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Poll for agent replies when in LIVE_SUPPORT state
  useEffect(() => {
    if (chatState !== 'LIVE_SUPPORT' || !memory.rootMessageId) return

    const interval = setInterval(async () => {
      try {
        const params = new URLSearchParams({
          rootMessageId: memory.rootMessageId!,
          since: lastPollTimeRef.current,
        })
        const res = await fetch(`/api/chat/poll?${params}`)
        const data = await res.json()
        if (data.replies?.length > 0) {
          setMessages((prev) => [
            ...prev,
            ...data.replies.map((r: { text: string }) => ({
              role: 'bot' as const,
              text: r.text,
            })),
          ])
          lastPollTimeRef.current = data.replies[data.replies.length - 1].timestamp
        }
      } catch {
        // Ignore polling errors silently
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [chatState, memory.rootMessageId])

  const handleSend = useCallback(
    async (userText: string) => {
      const isLiveSupport = chatState === 'LIVE_SUPPORT'

      // Don't show user message for internal triggers
      const showUserMessage =
        userText !== '__connect_to_support' &&
        (chatState !== 'DONE' || userText !== 'start_over') &&
        (chatState !== 'LIVE_SUPPORT' || userText !== 'start_over')

      setOfferConnect(false)

      // Map button values to display labels for user messages
      let displayText = userText
      if (currentButtons) {
        const btn = currentButtons.find((b) => b.value === userText)
        if (btn) displayText = btn.label
      }

      if (showUserMessage) {
        setMessages((prev) => [...prev, { role: 'user', text: displayText }])
      }

      // In live support, don't show typing indicator — message is just forwarded
      if (!isLiveSupport) {
        setIsLoading(true)
      }

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state: chatState, memory, userText, messages, stateSection: stateSection?.slug }),
        })

        const data = await res.json()

        if (data.error) {
          setMessages((prev) => [
            ...prev,
            { role: 'bot', text: 'Something went wrong. Please try again.' },
          ])
        } else {
          setChatState(data.state)
          setMemory(data.memory)
          // Don't add empty bot replies (live support forwarded messages return empty)
          if (data.reply) {
            setMessages((prev) => [...prev, { role: 'bot', text: data.reply }])
          }
          setCurrentInputType(data.inputType)
          setCurrentButtons(data.buttons)
          setCurrentFormFields(data.formFields)
          setOfferConnect(!!data.offerConnect)

          // Reset poll timestamp when entering live support
          if (data.isLiveSupport && chatState !== 'LIVE_SUPPORT') {
            lastPollTimeRef.current = new Date().toISOString()
          }
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: 'bot',
            text: "I'm having trouble connecting. Please try again or contact us at (212) 252-6900.",
          },
        ])
      } finally {
        setIsLoading(false)
      }
    },
    [chatState, memory, currentButtons, messages, stateSection]
  )

  if (hydratedFor !== storageKey) return null

  // Collapsed launcher
  if (!isOpen) {
    return (
      <button
        className="chat-launcher"
        onClick={() => setIsOpen(true)}
        aria-label="Chat with us"
        title="Chat with us"
      >
        <span className="chat-launcher-label">Chat with us</span>
        <span className="chat-launcher-icon">
          <MessageCircle size={28} strokeWidth={2} />
        </span>
      </button>
    )
  }

  // Expanded panel
  return (
    <div className="chat-panel">
      {/* Header */}
      <div className="chat-header">
        <button
          className="chat-header-clear"
          onClick={resetChat}
          aria-label="Clear chat"
          title="Clear chat"
        >
          <RotateCcw size={16} />
          <span>Clear</span>
        </button>
        <span className="chat-header-title">{stateSection ? `America Works ${stateSection.name}` : 'America Works'}</span>
        <button
          className="chat-header-close"
          onClick={() => setIsOpen(false)}
          aria-label="Close chat"
        >
          <X size={20} />
        </button>
      </div>

      {/* Live support banner */}
      {chatState === 'LIVE_SUPPORT' && (
        <div className="chat-live-banner">
          <span className="chat-live-dot" />
          Connected to live support
        </div>
      )}

      {/* Messages */}
      <div className="chat-messages">
        {messages.map((msg, i) => (
          <ChatMessage key={i} role={msg.role} text={msg.text} />
        ))}
        {offerConnect && !isLoading && (
          <div className="chat-message-row chat-message-row--bot">
            <button
              className="chat-connect-btn"
              onClick={() => handleSend('__connect_to_support')}
            >
              Click here for live support
            </button>
          </div>
        )}
        {isLoading && (
          <div className="chat-message-row chat-message-row--bot">
            <div className="chat-bubble chat-bubble--bot">
              <div className="chat-typing">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <ChatInput
        inputType={currentInputType}
        buttons={currentButtons}
        formFields={currentFormFields}
        isLoading={isLoading}
        onSend={handleSend}
        placeholder={getPlaceholder(chatState, memory)}
      />
    </div>
  )
}
