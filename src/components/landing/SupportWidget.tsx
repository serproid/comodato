import { Headset, MessageCircle, Phone, Send, ShoppingBag, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useRequestModal } from '@/components/request/requestModalContext'
import { appConfig, whatsappUrl } from '@/lib/config'
import { OPEN_SUPPORT_CHAT_EVENT } from '@/lib/support'

export function SupportWidget() {
  const { openRequest } = useRequestModal()
  const [actionsOpen, setActionsOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [joined, setJoined] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<string[]>([])
  const messagesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOpenChat = () => {
      setChatOpen(true)
      setActionsOpen(false)
    }
    window.addEventListener(OPEN_SUPPORT_CHAT_EVENT, handleOpenChat)
    return () => window.removeEventListener(OPEN_SUPPORT_CHAT_EVENT, handleOpenChat)
  }, [])

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight
    }
  }, [messages])

  function joinQueue() {
    if (!name.trim() || phone.replace(/\D/g, '').length < 10) return
    setJoined(true)
    setMessages([
      'Você entrou na fila do atendimento comercial.',
      'Enquanto isso, conte o que você precisa — a equipe Solar dará sequência por aqui.',
    ])
  }

  function sendMessage() {
    const trimmed = message.trim()
    if (!trimmed) return
    setMessages((current) => [...current, trimmed])
    setMessage('')
  }

  return (
    <>
      <div className="fixed right-4 bottom-5 z-40 flex flex-col items-end gap-2.5">
        {actionsOpen ? (
          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={() => {
                setActionsOpen(false)
                setChatOpen(true)
              }}
              className="bg-wine-900 hover:bg-brand-600 flex items-center gap-2 rounded-full px-4 py-3 text-xs font-bold text-white shadow-lg transition-colors"
            >
              <Headset className="size-4" />
              Chat de atendimento
            </button>
            <button
              type="button"
              onClick={() => {
                setActionsOpen(false)
                openRequest()
              }}
              className="bg-wine-900 hover:bg-brand-600 flex items-center gap-2 rounded-full px-4 py-3 text-xs font-bold text-white shadow-lg transition-colors"
            >
              <ShoppingBag className="size-4" />
              Desejo fazer pedidos
            </button>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setActionsOpen(false)}
              className="bg-wine-900 hover:bg-brand-600 flex items-center gap-2 rounded-full px-4 py-3 text-xs font-bold text-white shadow-lg transition-colors"
            >
              <MessageCircle className="size-4" />
              Contato e suporte
            </a>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setActionsOpen((current) => !current)}
          aria-label={actionsOpen ? 'Fechar opções de atendimento' : 'Abrir opções de atendimento'}
          aria-expanded={actionsOpen}
          className="bg-wine-900 hover:bg-brand-600 flex size-14 items-center justify-center rounded-full text-white shadow-[0_8px_26px_rgba(0,0,0,0.28)] transition-colors"
        >
          {actionsOpen ? <X className="size-6" /> : <Phone className="size-6" />}
        </button>
      </div>

      {chatOpen ? (
        <div className="fixed right-4 bottom-24 z-50 flex w-[min(350px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_45px_rgba(0,0,0,0.22)]">
          <div className="bg-brand-600 flex items-center justify-between px-4 py-3 text-white">
            <span className="text-sm font-bold">Assistente comercial</span>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Fechar chat"
              className="flex size-7 items-center justify-center rounded-full bg-white/20 hover:bg-white/30"
            >
              <X className="size-4" />
            </button>
          </div>

          <div
            ref={messagesRef}
            className="text-muted h-56 space-y-2 overflow-y-auto p-4 text-[13px] leading-relaxed"
          >
            {joined ? (
              messages.map((item, index) => (
                <p key={`${item}-${index}`} className="text-ink rounded-xl bg-slate-50 px-3 py-2">
                  {item}
                </p>
              ))
            ) : (
              <p className="text-ink rounded-xl bg-slate-50 px-3 py-2">
                Entre na fila para conversar com nosso atendimento.
              </p>
            )}
          </div>

          {joined ? (
            <div className="flex gap-1.5 border-t border-slate-200 p-2.5">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') sendMessage()
                }}
                placeholder="Digite sua dúvida..."
                className="focus:border-brand-600 h-10 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={sendMessage}
                aria-label="Enviar mensagem"
                className="bg-brand-600 hover:bg-brand-700 flex size-10 items-center justify-center rounded-lg text-white"
              >
                <Send className="size-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-2 border-t border-slate-200 p-3">
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Seu nome"
                className="focus:border-brand-600 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:outline-none"
              />
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Seu telefone com DDD"
                inputMode="tel"
                className="focus:border-brand-600 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={joinQueue}
                className="bg-brand-600 hover:bg-brand-700 h-10 w-full rounded-lg text-sm font-bold text-white"
              >
                Entrar na fila
              </button>
              <p className="text-muted text-center text-[11px]">
                {appConfig.contact.email} • atendimento humano será conectado pela equipe
              </p>
            </div>
          )}
        </div>
      ) : null}
    </>
  )
}
