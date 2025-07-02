import BigNumber from 'bignumber.js'
import Image from 'next/image'
import { useChainId } from 'wagmi'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import { TextIconButton } from '@/components/buttons/IconButton'
import Modal from '@/components/modal'
import { PROTOCOL_EARLY_TOKEN, PROTOCOL_OPTIONS_TOKEN, PROTOCOL_VE_NFT } from '@/config/tokens'
import { formatAmount } from '@/lib/utils'
import { InfoCircleWhite, XIcon } from '@/svgs'

export default function ConfirmClaimModal({
  isOpen,
  onClose,
  amount,
  claimTokens,
  isPending,
  uniIncentive,
}: {
  isOpen: boolean
  onClose: () => void
  amount?: string
  claimTokens: (bonus: boolean) => Promise<void>
  isPending: boolean
  uniIncentive: number
}) {
  const chainId = useChainId()
  const veCatxToken = PROTOCOL_VE_NFT[chainId]
  const earlyToken = PROTOCOL_EARLY_TOKEN[chainId]
  const optionToken = PROTOCOL_OPTIONS_TOKEN[chainId]
  const usdValueNormal = new BigNumber(amount || '0').div(4).times(earlyToken?.price || 0)
  return (
    <Modal
      isOpen={isOpen}
      closeModal={onClose}
      onClose={onClose}
      title='Claim'
      zIndex={50}
      isIntl={false}
      background='bg-white'
      showHeadModal={false}
      width='650px'
    >
      <div className='flex flex-col gap-5 p-4'>
        <div className='flex items-center justify-between'>
          <span className='text-2xl font-medium lg:text-[32px]'>Claim</span>
          <div className='flex items-center justify-end gap-2'>
            <div className='flex hidden items-center gap-1 rounded-full bg-primary-900 p-1.5 lg:flex'>
              <InfoCircleWhite className='h-4 w-4 stroke-neutral-200' />
              <span className='text-xs text-neutral-200'>All</span>
              <span className='text-xs font-bold text-secondary-200'>veCATX</span>
              <span className='text-xs text-neutral-200'>NFTs are 2 Years Locked</span>
            </div>
            <TextIconButton className='h-4 w-4' Icon={XIcon} onClick={onClose} />
          </div>
        </div>
        <div className='flex justify-end lg:hidden'>
          <div className='flex items-center gap-2'>
            <div className='flex items-center gap-1 rounded-full bg-primary-900 p-1.5'>
              <InfoCircleWhite className='h-4 w-4 stroke-neutral-200' />
              <span className='text-xs text-neutral-200'>All</span>
              <span className='text-xs font-bold text-secondary-200'>veCATX</span>
              <span className='text-xs text-neutral-200'>NFTs are 2 Years Locked</span>
            </div>
          </div>
        </div>
        <div className='flex text-neutral-300'>
          Simply claim your rewards or unlock a new passive income level—lock, vote, and earn incentives plus swap fees
          every week!
        </div>
        <div className='flex w-full justify-between rounded-lg border-2 border-neutral-800 p-3'>
          <div className='flex w-full flex-col items-center justify-center gap-2 text-xl text-neutral-200 lg:flex-row'>
            <div className='flex items-center gap-2'>
              <Image
                src={veCatxToken.logoURI}
                alt={veCatxToken.symbol}
                className='h-6 w-6 rounded-full'
                width={24}
                height={24}
              />
              <span className='text-md font-bold text-neutral-200'>{amount || '0'} veCATX</span>
            </div>
            +
            <div className='bg-gradient inline-flex items-center justify-center gap-2 rounded-full border border-primary-700 bg-neutral-700 p-1.5 text-sm text-neutral-50'>
              <Image
                src={earlyToken.logoURI}
                alt={earlyToken.symbol}
                className='h-6 w-6 rounded-full'
                width={24}
                height={24}
              />
              <span>{formatAmount(amount, true)}</span>
              <span>veCATX</span>
            </div>
            +
            <div className='bg-gradient inline-flex items-center justify-center gap-2 rounded-full border border-primary-700 bg-neutral-700 p-1.5 text-sm text-neutral-50'>
              <Image
                src='https://cdn.jsdelivr.net/gh/Lynexfi/lynex-lists@main/tokens/assets/UNI.png'
                alt='uni'
                className='h-6 w-6 rounded-full'
                width={24}
                height={24}
              />
              <span>{formatAmount(uniIncentive, true)}</span>
              <span>Uniswap</span>
            </div>
            = $3,000
          </div>
        </div>
        <SecondaryButton
          className='flex w-full items-center justify-center gap-2 rounded-lg border-2 border-primary-700 bg-primary-950 p-3'
          disabled={isPending}
          onClick={() => claimTokens(true)}
        >
          <span className='font-semibold text-secondary-200'>BOOST REWARDS veCATX + UNI</span>
        </SecondaryButton>
        <div className='flex h-[42px] w-full items-center justify-center'>Or</div>
        <div className='flex w-full rounded-lg border-2 border-neutral-800 p-3'>
          <div className='flex w-full items-center gap-3'>
            <Image
              src={optionToken.logoURI}
              alt={optionToken.symbol}
              className='h-6 w-6 rounded-full'
              width={24}
              height={24}
            />
            <div className='flex flex-col'>
              <span className='text-md font-bold text-neutral-200'>
                {formatAmount(new BigNumber(amount || '0').div(4))} oCATX
              </span>
              <span className='text-xs text-neutral-200'>${formatAmount(usdValueNormal)}</span>
            </div>
          </div>
          <div className='flex w-full items-center gap-3'>
            <Image
              src={veCatxToken.logoURI}
              alt={veCatxToken.symbol}
              className='h-6 w-6 rounded-full'
              width={24}
              height={24}
            />
            <div className='flex flex-col'>
              <span className='text-md font-bold text-neutral-200'>
                {formatAmount(new BigNumber(amount || '0').div(4))} veCATX
              </span>
              <span className='text-xs text-neutral-200'>${formatAmount(usdValueNormal)}</span>
            </div>
          </div>
        </div>
        <PrimaryButton className='w-full' disabled={isPending} onClick={() => claimTokens(false)}>
          JUST CLAIM oCATX + veCATX
        </PrimaryButton>
      </div>
    </Modal>
  )
}
