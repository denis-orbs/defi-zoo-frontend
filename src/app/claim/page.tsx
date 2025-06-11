'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'
import { useAccount, useChainId } from 'wagmi'

import Box from '@/components/box'
import { PrimaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { LoadingIndicator } from '@/components/loadingIndicator'
import Skeleton from '@/components/skeleton'
import { Paragraph, TextHeading } from '@/components/typography'
import { PROTOCOL_TOKEN } from '@/config/tokens'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount, ZERO_VALUE } from '@/lib/utils'
import { useClaimOptionTokens, useTokenClaimBalance } from '@/state/claim/hooks'

export default function ClaimPage() {
  const { push } = useRouter()
  const chainId = useChainId()
  const { currentProject } = useProject()
  const { address: account } = useAccount()
  const [pendingBonus, setPendingBonus] = useState<boolean | null>(null)
  const eCatxToken = PROTOCOL_TOKEN[chainId]
  const {
    data: { balance, token },
    isLoading,
  } = useTokenClaimBalance()
  const usdValueWithBonus = eCatxToken ? formatAmount(Number(balance || ZERO_VALUE) * eCatxToken.price, true, 2) : '0'
  const usdValue = eCatxToken ? formatAmount(Number(balance.div(4) || ZERO_VALUE) * eCatxToken.price, true, 2) : '0'
  const { mutateAsync: claim } = useClaimOptionTokens()

  const handleClaim = useCallback(
    async (bonus: boolean) => {
      setPendingBonus(bonus)
      try {
        await claim({
          amount: balance,
          bonus,
          tokenAddress: token.address,
        })
      } finally {
        setPendingBonus(null)
      }
    },
    [claim, balance, token?.address],
  )

  const isClaimingStandard = pendingBonus === false
  const isClaimingWithBonus = pendingBonus === true
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-8'>
        <div className='flex flex-col gap-2'>
          <h1 className='text-4xl font-bold text-neutral-100 md:text-5xl'>Claim & Convert eCATX</h1>
          <p className='max-w-3xl text-neutral-300'>
            Claim your eCATX tokens and convert.{' '}
            <a
              className='text-primary-500 hover:text-primary-400'
              target='_blank'
              rel='noopener noreferrer'
              href={`${currentProject.socials.docs}/tokenomics/tokens/ecatx-pre-mining-token`}
            >
              Learn More
            </a>
          </p>
        </div>
      </div>
      {isLoading && (
        <Box className='flex h-[160px] min-w-[225px] flex-col gap-4'>
          <div className='flex items-start justify-between gap-4'>
            <div className='flex items-center gap-3'>
              <Skeleton className='h-6 w-[280px]' />
            </div>
          </div>
          <div className='flex flex-col gap-2'>
            <Skeleton className='h-5 w-[180px]' />
            <Skeleton className='h-5 w-[280px]' />
          </div>
        </Box>
      )}
      {!isLoading && balance?.eq(ZERO_VALUE) && (
        <Box className='flex h-[160px] min-w-[225px] flex-col items-center justify-center gap-4'>
          <TextHeading className='mb-2 text-xl'>No tokens to claim</TextHeading>
          <Paragraph className='max-w-md text-neutral-400'>Forgot to claim?</Paragraph>
          <span className='cursor-pointer text-primary-500 hover:text-primary-400' onClick={() => push('/mining')}>
            Head to the pre-mining page
          </span>
        </Box>
      )}
      {!isLoading && balance?.gt(ZERO_VALUE) && (
        <div className='flex flex-col items-stretch justify-center gap-4 p-2 text-center lg:flex-row lg:p-0'>
          <div className='flex w-full flex-col rounded-lg border-2 border-neutral-800 bg-neutral-900 p-8'>
            <span className='text-2xl font-bold text-neutral-100'>Your Distribution</span>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex border-b p-4 lg:col-start-4'>
                <div className='flex flex-1 items-center '>
                  <span>CATX</span>
                </div>
                <div className='flex flex-1 items-center justify-end gap-2'>
                  <span>{formatAmount(balance.div(4))}</span>
                  <span className='font-bold text-neutral-500'>(≈ ${usdValue})</span>
                </div>
              </div>
            </div>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex border-b p-4 lg:col-start-4'>
                <div className='flex flex-1 items-center '>
                  <span>eCATX</span>
                </div>
                <div className='flex flex-1 items-center justify-end gap-2'>
                  <span>{formatAmount(balance.div(4))}</span>
                  <span className='font-bold text-neutral-500'>(≈ ${usdValue})</span>
                </div>
              </div>
            </div>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex lg:col-start-4'>
                <div className='mt-3 flex flex-1'>
                  {account ? (
                    <PrimaryButton className='w-full' disabled={isClaimingStandard} onClick={() => handleClaim(false)}>
                      {isClaimingStandard ? (
                        <div className='flex items-center justify-center gap-2'>
                          <LoadingIndicator color='primary' className='h-4 w-4' />
                          <span>Claiming...</span>
                        </div>
                      ) : (
                        'Claim'
                      )}
                    </PrimaryButton>
                  ) : (
                    <ConnectButton className='h-12 w-full text-lg' />
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className='flex items-center justify-center gap-4 lg:flex-col'>
            <div className='h-0.5 w-[70px] border-t border-neutral-700 lg:h-[42px] lg:w-1 lg:border-r lg:border-t-0' />
            <div className='flex h-[46px] w-[46px] items-center justify-center rounded-full border-2 border-neutral-800 bg-neutral-900 font-bold text-neutral-100'>
              OR
            </div>
            <div className='h-0.5 w-[70px] border-t border-neutral-700 lg:h-[42px] lg:w-1 lg:border-r lg:border-t-0' />
          </div>
          <div className='flex w-full flex-col rounded-lg border-2 border-neutral-800 bg-neutral-900 p-8'>
            <span className='text-2xl font-bold text-neutral-100'>Your Distribution + Bonus</span>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex border-b p-4 lg:col-start-4'>
                <div className='flex flex-1 items-center '>
                  <span>eCATX</span>
                </div>
                <div className='flex flex-1 items-center justify-end gap-2'>
                  <span>{formatAmount(balance)}</span>
                  <span className='font-bold text-neutral-500'>(≈ ${usdValueWithBonus})</span>
                </div>
              </div>
            </div>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12' style={{ height: '53px' }} />
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex lg:col-start-4'>
                <div className='mt-3 flex flex-1'>
                  {account ? (
                    <PrimaryButton className='w-full' disabled={isClaimingWithBonus} onClick={() => handleClaim(true)}>
                      {isClaimingWithBonus ? (
                        <div className='flex items-center justify-center gap-2'>
                          <LoadingIndicator color='primary' className='h-4 w-4' />
                          <span>Claiming...</span>
                        </div>
                      ) : (
                        'Claim'
                      )}
                    </PrimaryButton>
                  ) : (
                    <ConnectButton className='h-12 w-full text-lg' />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
