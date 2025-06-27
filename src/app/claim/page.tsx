'use client'

import BigNumber from 'bignumber.js'
import Image from 'next/image'
import React, { useCallback, useEffect, useState } from 'react'
import { useAccount, useChainId } from 'wagmi'

import ConfirmClaimModal from '@/app/claim/ConfirmClaimModal'
import { PrimaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import CheckBox from '@/components/checkbox'
import BalanceInput from '@/components/input/BalanceInput'
import { LoadingIndicator } from '@/components/loadingIndicator'
import Selection from '@/components/selection'
import { PROTOCOL_EARLY_TOKEN, PROTOCOL_OPTIONS_TOKEN, PROTOCOL_VE_NFT } from '@/config/tokens'
import { cn, formatAmount, ZERO_VALUE } from '@/lib/utils'
import { useClaimOptionTokens, useTokenClaimBalance } from '@/state/claim/hooks'
import { ArrowDownIcon, InfoCircleWhite, PlusCircleIcon } from '@/svgs'

export default function ClaimPage() {
  const chainId = useChainId()
  const { address: account } = useAccount()
  const earlyToken = PROTOCOL_EARLY_TOKEN[chainId]
  const veCatxToken = PROTOCOL_VE_NFT[chainId]
  const optionToken = PROTOCOL_OPTIONS_TOKEN[chainId]
  const [inputAmount, setInputAmount] = useState('')
  const [tab, setTab] = useState<string>('bonus')
  const [maxLockChecked, setMaxLockChecked] = useState<boolean>(true)
  const [openConfirmModal, setOpenConfirmModal] = useState<boolean>(false)
  const viewSelections = React.useMemo(
    () => [
      {
        label: 'veCATX + UNI',
        active: tab === 'bonus',
        onClickHandler: () => setTab('bonus'),
      },
      {
        label: 'veCATX + oCATX',
        active: tab === 'normal',
        onClickHandler: () => setTab('normal'),
      },
    ],
    [tab, setTab],
  )
  const {
    data: { balance, token },
  } = useTokenClaimBalance(earlyToken)
  const usdTotalValue = earlyToken ? formatAmount(Number(balance || ZERO_VALUE) * earlyToken.price, true, 2) : '0'
  const { mutateAsync: claim, isPending, isSuccess } = useClaimOptionTokens()

  const claimTokens = useCallback(
    async (bonus: boolean) => {
      await claim({
        amount: new BigNumber(inputAmount),
        bonus,
        tokenAddress: token.address,
      })
    },
    [claim, inputAmount, token?.address],
  )
  const handleClaim = () => {
    if (tab === 'normal') {
      setOpenConfirmModal(true)
    } else {
      claimTokens(true)
    }
  }

  useEffect(() => {
    if (isSuccess) {
      setOpenConfirmModal(false)
    }
  }, [isSuccess])
  return (
    <div className='relative flex flex-col items-center gap-4'>
      <ConfirmClaimModal
        isOpen={openConfirmModal}
        onClose={() => setOpenConfirmModal(false)}
        amount={inputAmount}
        claimTokens={claimTokens}
        isPending={isPending}
      />
      <div className='flex flex-col' style={{ position: 'absolute', zIndex: -1, width: '100%' }}>
        <Image width={1043} height={296} className='w-full' src='/projects/catex/claimCover.png' alt='cover claim' />
      </div>
      <div className='mt-[105px] flex w-full max-w-[650px] flex-col rounded-lg border-2 border-neutral-800 bg-neutral-900 p-4 lg:p-8'>
        <div className='flex flex-col gap-4'>
          <h1 className='text-2xl font-bold text-neutral-100 lg:text-3xl '>eCATX Token Claim</h1>
          <p className='max-w-3xl text-sm text-neutral-300 lg:text-base'>
            Please connect your wallet to claim tokens and select convert option. No migration needed, polygon tokens
            already airdroped 1 to 1 at unichain.
          </p>
        </div>
        <div className='mt-[26px] flex w-full flex-col gap-3 rounded-lg border-2 border-neutral-800 bg-neutral-900 p-2 lg:p-5'>
          <div className='flex items-center gap-3'>
            <Image
              src={earlyToken.logoURI}
              alt={earlyToken.symbol}
              className='h-12 w-12 rounded-full'
              width={48}
              height={48}
            />
            <div className='flex flex-col'>
              <span className='font-bold text-neutral-100'>eCATX</span>
              <div className='text-xs font-medium text-neutral-400'>
                {formatAmount(balance)} ≈ ${usdTotalValue}
              </div>
            </div>
          </div>
          <Selection className='w-full' data={viewSelections} isFull />
          <BalanceInput
            title='Convert'
            asset={token}
            setAsset={null}
            amount={inputAmount}
            onAmountChange={setInputAmount}
            autoFocus
            classNameContainer={`${tab === 'bonus' ? ' claim-container-balance-bonus' : 'claim-container-balance'}`}
            classNameTabs='claim-tabs-balance'
          />
          <div className='relative flex'>
            <div
              className={cn(
                'absolute left-0 right-0 top-[-20px] z-10 m-auto',
                'group inline-flex h-7 w-7 cursor-pointer items-center justify-center',
                'rounded-lg border-2 border-primary-700 bg-primary-950 font-medium',
              )}
            >
              <ArrowDownIcon className='h-4 w-4 stroke-neutral-200 transition-all' />
            </div>
          </div>
          {tab === 'bonus' && (
            <>
              <div className='mt-[-10px] flex w-full flex-col justify-between gap-3 rounded-lg border-2 border-neutral-800 p-2 pb-3 pt-3 lg:flex-row lg:gap-0'>
                <div className='flex flex-col items-center justify-center gap-1 text-xl text-neutral-200 lg:flex-row'>
                  <span className='text-lg'>{formatAmount(inputAmount || '0', true)}</span>+
                  <div className='bg-gradient inline-flex items-center justify-center gap-2 rounded-full border border-primary-700 bg-neutral-700 p-1.5 text-sm text-neutral-50'>
                    <Image
                      src={earlyToken.logoURI}
                      alt={earlyToken.symbol}
                      className='h-6 w-6 rounded-full'
                      width={24}
                      height={24}
                    />
                    <span>{formatAmount(111222, true)}</span>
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
                    <span>{formatAmount(111222, true)}</span>
                    <span>Uniswap</span>
                  </div>
                </div>
                <div className='inline-flex items-center justify-center gap-2 rounded-full border border-primary-700 bg-neutral-600 p-1.5 text-sm text-neutral-200'>
                  <Image
                    src={veCatxToken.logoURI}
                    alt={veCatxToken.symbol}
                    className='h-6 w-6 rounded-full'
                    width={24}
                    height={24}
                  />
                  <span>{veCatxToken.symbol}</span>
                </div>
              </div>
              <div className='flex items-center space-x-4'>
                <CheckBox
                  id='maxLock'
                  checked={maxLockChecked}
                  setChecked={() => setMaxLockChecked(prev => !prev)}
                  className='rounded'
                />
                <label htmlFor='maxLock' className='flex items-center space-x-2 text-sm text-neutral-200'>
                  <span>Max lock this veCATX automatically every epoch</span>
                </label>
              </div>
              <div className='flex flex-col items-center justify-center gap-3 rounded-lg bg-primary-950 p-3'>
                <div className='flex w-full items-center justify-center'>
                  <span className='text-secondary-200'>veCATX {'>'} Locked CATX</span>
                </div>
                <div className='flex w-full flex-col items-center justify-between gap-3 lg:flex-row lg:gap-0'>
                  <div className='flex items-center gap-2 rounded-full bg-primary-900 p-1.5'>
                    <InfoCircleWhite className='h-4 w-4 stroke-neutral-200' />
                    <span className='text-neutral-200'>2 Year Locked</span>
                  </div>
                  <span className='text-center text-secondary-200 lg:text-left'>33% extra bonus + UNI Incentives</span>
                </div>
                <div className='flex w-full items-center justify-center text-center'>
                  <span className='text-xs text-primary-700'>
                    Lock eCATX into veCATX to earn and govern. Vote with veCATX to earn voting incentives and trading
                    fees. veCATX can be transferred, merged and split. You can hold multiple positions.
                  </span>
                </div>
              </div>
            </>
          )}
          {tab === 'normal' && (
            <>
              <div className='mt-[-10px] flex flex-col items-center justify-between rounded-lg border-2 border-neutral-800 p-3 lg:flex-row'>
                <span className='text-lg font-medium text-neutral-400'>
                  {formatAmount(new BigNumber(inputAmount || '0').div(4))}
                </span>
                <div className='flex flex-col items-center gap-2 lg:flex-row'>
                  <div className='flex items-center gap-2 rounded-full bg-primary-900 p-1.5'>
                    <InfoCircleWhite className='h-4 w-4 stroke-neutral-200' />
                    <span className='text-neutral-200'>Options Token</span>
                  </div>
                  <div className='inline-flex items-center justify-center gap-2 rounded-full border border-primary-700 bg-neutral-600 p-1.5 text-sm text-neutral-200'>
                    <Image
                      src={optionToken.logoURI}
                      alt={optionToken.symbol}
                      className='h-6 w-6 rounded-full'
                      width={24}
                      height={24}
                    />
                    <span>{optionToken.symbol}</span>
                  </div>
                </div>
              </div>
              <div className='relative flex'>
                <div
                  className={cn(
                    'absolute left-0 right-0 top-[-20px] z-10 m-auto',
                    'group inline-flex h-7 w-7 cursor-pointer items-center justify-center',
                    'rounded-lg border-2 border-primary-700 bg-primary-950 font-medium',
                  )}
                >
                  <PlusCircleIcon className='h-4 w-4 stroke-neutral-200 transition-all' />
                </div>
              </div>
              <div className='mt-[-10px] flex flex-col items-center justify-between rounded-lg border-2 border-neutral-800 p-3 lg:flex-row'>
                <span className='text-lg font-medium text-neutral-400'>
                  {formatAmount(new BigNumber(inputAmount || '0').div(4))}
                </span>
                <div className='flex flex-col items-center gap-2 lg:flex-row'>
                  <div className='flex items-center gap-2 rounded-full bg-primary-900 p-1.5'>
                    <InfoCircleWhite className='h-4 w-4 stroke-neutral-200' />
                    <span className='text-neutral-200'>2 Years Locked</span>
                  </div>
                  <div className='inline-flex items-center justify-center gap-2 rounded-full border border-primary-700 bg-neutral-600 p-1.5 text-sm text-neutral-200'>
                    <Image
                      src={veCatxToken.logoURI}
                      alt={veCatxToken.symbol}
                      className='h-6 w-6 rounded-full'
                      width={24}
                      height={24}
                    />
                    <span>{veCatxToken.symbol}</span>
                  </div>
                </div>
              </div>
              <div className='flex flex-col items-center justify-center gap-1 rounded-lg bg-primary-950 p-3 lg:flex-row'>
                <span className='text-xs font-bold text-secondary-200'>
                  veCATX up to 33% Bonus + Uni Rewards for 2 Years lock.
                </span>
                <span
                  className='cursor-pointer text-xs font-bold text-primary-600 underline'
                  onClick={() => setTab('bonus')}
                >
                  Convert all to veCATX {'>'}
                </span>
              </div>
            </>
          )}
          {account ? (
            <PrimaryButton
              className='w-full'
              disabled={
                isPending ||
                inputAmount === '' ||
                inputAmount === '0' ||
                (balance && inputAmount && new BigNumber(inputAmount).gt(balance))
              }
              onClick={handleClaim}
            >
              {isPending ? (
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
      {/* {isLoading && (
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
      )} */}
    </div>
  )
}
