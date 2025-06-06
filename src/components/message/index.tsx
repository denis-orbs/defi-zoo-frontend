import React from 'react'
import { useTranslation } from 'react-i18next'
import { linea, zircuit } from 'viem/chains'

import { SupportedChainIds } from '@/config'
import { AlertTriangleIcon, CheckGradientIcon, InfoCircleGradient, XIcon } from '@/svgs'

import { EmphasisButton } from '../buttons/Button'
import { TextIconButton } from '../buttons/IconButton'
import Highlight from '../highlight'
import { Paragraph, TextHeading } from '../typography'

interface SuccessMessageProps {
  closeToast?: () => void
  title: string
  desc?: string
  hash?: string | null
  chainId: SupportedChainIds
  icon?: React.ReactNode | null
  translate?: boolean
}

export function SuccessMessage({
  closeToast,
  title,
  desc,
  hash = null,
  chainId,
  icon = null,
  translate = true,
}: SuccessMessageProps) {
  const { t } = useTranslation()

  return (
    <div className='flex items-start justify-between gap-4'>
      <div className='flex items-center gap-4'>
        <Highlight className='bg-success-700'>{icon || <CheckGradientIcon className='h-4 w-4' />}</Highlight>
        <div className='w-full'>
          <TextHeading>{translate ? t(title) : title}</TextHeading>
          {desc && <Paragraph className='text-sm'>{t(desc)}</Paragraph>}
          {hash && (
            <EmphasisButton
              className='mt-2 p-2 text-xs'
              onClick={() => {
                // TODO: make dynamic
                window.open(
                  `${
                    chainId === linea.id ? linea.blockExplorers.default.url : zircuit.blockExplorers.default.url
                  }/tx/${hash}`,
                  '_blank',
                )
              }}
            >
              {t('See Transaction')}
            </EmphasisButton>
          )}
        </div>
      </div>
      <TextIconButton className='h-6 w-6 lg:h-6 lg:w-6' classNames='lg:h-4 lg:w-4' Icon={XIcon} onClick={closeToast} />
    </div>
  )
}

interface ErrorMessageProps {
  closeToast?: () => void
  title: string
  desc: string
  icon?: React.ReactNode | null
  translate?: boolean
}

export function ErrorMessage({ closeToast, title, desc, icon = null, translate = true }: ErrorMessageProps) {
  const { t } = useTranslation()

  return (
    <div className='flex items-start justify-between gap-4'>
      <div className='flex items-center gap-4'>
        <Highlight className='bg-error-500'>{icon || <InfoCircleGradient className='h-4 w-4' />}</Highlight>
        <div>
          <div className='flex flex-col gap-1'>
            <TextHeading>{translate ? t(title) : title}</TextHeading>
            {desc && <Paragraph className='text-sm'>{t(desc)}</Paragraph>}
          </div>
        </div>
      </div>
      <TextIconButton className='h-6 w-6 lg:h-6 lg:w-6' classNames='lg:h-4 lg:w-4' Icon={XIcon} onClick={closeToast} />
    </div>
  )
}

interface WarnMessageProps {
  closeToast?: () => void
  desc: string
  params?: Record<string, any>
}

export function WarnMessage({ closeToast, desc, params }: WarnMessageProps) {
  const { t } = useTranslation()

  return (
    <div className='flex items-start justify-between gap-4'>
      <div className='flex items-center gap-4'>
        <Highlight className='bg-warn-700'>
          <AlertTriangleIcon className='h-4 w-4' />
        </Highlight>
        <div>
          <div className='flex flex-col gap-1'>
            <TextHeading>{t('Warning')}</TextHeading>
            <Paragraph className='text-sm'>{t(desc, { ...params, returnObjects: false })}</Paragraph>
          </div>
        </div>
      </div>
      <TextIconButton className='h-6 w-6 lg:h-6 lg:w-6' classNames='lg:h-4 lg:w-4' Icon={XIcon} onClick={closeToast} />
    </div>
  )
}
