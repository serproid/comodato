export const OPEN_SUPPORT_CHAT_EVENT = 'solar:open-support-chat'

export function openSupportChat() {
  window.dispatchEvent(new CustomEvent(OPEN_SUPPORT_CHAT_EVENT))
}
