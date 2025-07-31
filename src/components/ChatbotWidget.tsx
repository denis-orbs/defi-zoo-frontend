'use client'

import PlunoWebChatbot, { PlunoWebChatbotConfig } from 'pluno-web-chatbot'

import { useProject } from '@/context/ProjectProvider'

export default function ChatbotWidget() {
  const { currentProject } = useProject()

  const config: PlunoWebChatbotConfig = {
    theme: 'dark',
    primaryColor: '#3B82F6',
    widgetTitle: `${currentProject.title} Support`,
    firstMessage: `Welcome to ${currentProject.title}! How can I help you today?`,
    disclaimer: 'This is an AI assistant. For critical issues, please contact our support team.',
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
    positionRight: '24px',
    positionBottom: '24px',
  }

  return (
    <div className='chatbot-widget-wrapper'>
      <PlunoWebChatbot communityId={currentProject.chatbotId} config={config} />
    </div>
  )
}
