'use client'

import { useRouter } from 'next/navigation'
import { useAccount } from 'wagmi'

import Box from '@/components/box'
import { PrimaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import Skeleton from '@/components/skeleton'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import useTokenClaimBalance from '@/state/claim/hooks'

export default function ClaimPage() {
  const { push } = useRouter()
  const { currentProject } = useProject()
  const { address: account } = useAccount()
  const { data, isLoading } = useTokenClaimBalance()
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
      {!isLoading && data?.eq(0n) && (
        <Box className='flex h-[160px] min-w-[225px] flex-col items-center justify-center gap-4'>
          <TextHeading className='mb-2 text-xl'>No tokens to claim</TextHeading>
          <Paragraph className='max-w-md text-neutral-400'>Forgot to claim?</Paragraph>
          <span className='cursor-pointer text-primary-500 hover:text-primary-400' onClick={() => push('/mining')}>
            Head to the preminning page
          </span>
        </Box>
      )}
      {!isLoading && data?.gt(0n) && (
        <div className='flex flex-col items-center justify-center gap-4 p-2 text-center lg:flex-row lg:p-0'>
          <div className='flex w-full flex-col rounded-lg border-2 border-neutral-800 bg-neutral-900 p-8'>
            <span className='text-2xl font-bold text-neutral-100'>Your Distribution</span>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex border-b p-4 lg:col-start-4'>
                <div className='flex flex-1'>
                  <span>123,345,678.999</span>
                </div>
                <div className='flex flex-1 items-center justify-end'>
                  <span>CATX</span>
                </div>
              </div>
            </div>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex border-b p-4 lg:col-start-4'>
                <div className='flex flex-1'>
                  <span>123,345,678.999</span>
                </div>
                <div className='flex flex-1 items-center justify-end'>
                  <span>eCATX</span>
                </div>
              </div>
            </div>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex lg:col-start-4'>
                <div className='mt-3 flex flex-1'>
                  {account ? (
                    <PrimaryButton className='w-full' disabled={isLoading}>
                      Claim
                    </PrimaryButton>
                  ) : (
                    <ConnectButton className='h-12 w-full text-lg' />
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className='flex items-center gap-4 lg:flex-col'>
            <div className='h-0.5 w-[70px] border-t border-neutral-700 lg:h-[42px] lg:w-1 lg:border-r' />
            <div className='flex h-[46px] w-[46px] items-center justify-center rounded-full border-2 border-neutral-800 bg-neutral-900 font-bold text-neutral-100'>
              OR
            </div>
            <div className='h-0.5 w-[70px] border-t border-neutral-700 lg:h-[42px] lg:w-1 lg:border-r' />
          </div>
          <div className='flex w-full flex-col rounded-lg border-2 border-neutral-800 bg-neutral-900 p-8'>
            <span className='text-2xl font-bold text-neutral-100'>Your Distribution + Bonus</span>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex border-b p-4 lg:col-start-4'>
                <div className='flex flex-1'>
                  <span>123,345,678.999</span>
                </div>
                <div className='flex flex-1 items-center justify-end'>
                  <span>CATX</span>
                </div>
              </div>
            </div>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex border-b p-4 lg:col-start-4'>
                <div className='flex flex-1'>
                  <span>123,345,678.999</span>
                </div>
                <div className='flex flex-1 items-center justify-end'>
                  <span>eCATX</span>
                </div>
              </div>
            </div>
            <div className='grid grid-cols-1 gap-2 lg:grid-cols-12'>
              <div className='col-[6_/_span_6] col-start-1 flex lg:col-start-4'>
                <div className='mt-3 flex flex-1'>
                  {account ? (
                    <PrimaryButton className='w-full' disabled={isLoading}>
                      Claim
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
