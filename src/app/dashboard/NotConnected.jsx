'use client'

import ConnectButton from '@/components/buttons/ConnectButton'
import { useProject } from '@/context/ProjectProvider'

export default function NotConnected() {
  const { currentProject } = useProject()

  return (
    <div className='px-6'>
      <div className='flex w-full flex-col items-center justify-center gap-4 py-40'>
        <div className='flex flex-col items-center gap-3'>
          <h2>Begin your DeFi journey on {currentProject.title}</h2>
        </div>
        <ConnectButton />
      </div>
    </div>
  )
}
