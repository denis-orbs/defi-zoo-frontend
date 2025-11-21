'use client'

import PlunoWebChatbot, { PlunoWebChatbotConfig } from 'pluno-web-chatbot'

import { useProject } from '@/context/ProjectProvider'

export default function ChatbotWidget() {
  const { currentProject } = useProject()

  // For Catex, force the launcher to use the CATX logo image.
  const isCatex = currentProject.title?.toLowerCase() === 'catex'
  const CATEX_ICON_URL = 'https://cdn.jsdelivr.net/gh/Lynexfi/lynex-lists@main/tokens/assets/CATX.png'

  const config: PlunoWebChatbotConfig = {
    theme: 'dark',
    primaryColor: '#3B82F6',
    widgetTitle: `${currentProject.title} Support`,
    firstMessage: `Welcome to ${currentProject.title}! How can I help you today?`,
    disclaimer: 'This is an AI assistant. For critical issues, please contact our support team.',
    ...(isCatex
      ? {
          widgetIconUrl: CATEX_ICON_URL,
          assistantIconUrl: CATEX_ICON_URL,
        }
      : {}),
    actions: {
      contactSupport: {
        title: 'Contact Support Team',
        response: 'You can reach our support team on Discord or Telegram.',
      },
      thanks: {
        title: 'Thanks for the help!',
        response: "You're welcome! Let me know if you need anything else.",
      },
    },
  }

  return (
    <div className='chatbot-widget-wrapper'>
      <PlunoWebChatbot communityId={currentProject.chatbotId} config={config} />
    </div>
  )
}
