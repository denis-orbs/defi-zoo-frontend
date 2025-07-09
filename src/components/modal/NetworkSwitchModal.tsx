'use client'

import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { useDisconnect, useSwitchChain } from 'wagmi'

import { OutlinedButton, PrimaryButton } from '@/components/buttons/Button'
import CircleImage from '@/components/image/CircleImage'
import { SUPPORTED_CHAINS } from '@/config'
import { projectContent } from '@/config/content'

interface NetworkSwitchModalProps {
  isOpen: boolean
  closeModal: () => void
  allowedChains: number[]
}

function NetworkSwitchModal({ isOpen, closeModal, allowedChains }: NetworkSwitchModalProps) {
  const { switchChain } = useSwitchChain()
  const { disconnect } = useDisconnect()
  const { t } = useTranslation()

  const handleDisconnect = () => {
    disconnect()
    closeModal()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className='fixed inset-0 z-[9999] flex items-center justify-center'>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='absolute inset-0 bg-black'
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className='relative z-[10000] w-[min(calc(100%-2rem),400px)] overflow-hidden rounded-xl border border-neutral-700 bg-neutral-900 shadow-xl'
          >
            {/* Header */}
            <div className='flex items-center justify-between border-b border-neutral-800 px-4 py-3'>
              <h3 className='font-medium text-neutral-50'>{t('Switch Network')}</h3>
            </div>

            {/* Content */}
            <div className='p-3'>
              <p className='mb-3 text-sm text-neutral-300'>
                {t('Please switch to one of the supported networks to continue:')}
              </p>

              <div className='space-y-2'>
                {allowedChains.map(networkId => (
                  <motion.button
                    type='button'
                    key={networkId}
                    onClick={() => switchChain({ chainId: networkId })}
                    className='flex w-full items-center gap-3 rounded-lg border border-transparent bg-neutral-800 p-3 text-left transition-all hover:border-neutral-700 hover:bg-neutral-800/50'
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <CircleImage
                      src={projectContent[networkId].branding.tokenLogo}
                      alt={projectContent[networkId].branding.name}
                      className='h-8 w-8'
                    />
                    <div>
                      <p className='font-medium text-neutral-50'>{projectContent[networkId].branding.name}</p>
                      <p className='text-sm text-neutral-400'>
                        {SUPPORTED_CHAINS.find(chain => chain.id === networkId)?.name}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
              <div className='mt-4'>
                <Link href='/bridge'>
                  <PrimaryButton className='w-full'>Bridge</PrimaryButton>
                </Link>
              </div>
              <div className='mt-4'>
                <OutlinedButton onClick={handleDisconnect} className='w-full'>
                  Disconnect Wallet
                </OutlinedButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default NetworkSwitchModal
