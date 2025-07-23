'use client'

/**
 * @i18n
 * Claim Description
 * Loading {{symbol}}...
 * No {{symbol}} found
 * Select {{symbol}}
 */

import BigNumber from 'bignumber.js'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { linea } from 'viem/chains'
import { useAccount } from 'wagmi'

import { Info } from '@/components/alert'
import { TertiaryButton } from '@/components/buttons/Button'
import VeTheDropdown from '@/components/dropdown/VeTheDropdown'
import Spinner from '@/components/spinner'
import { BIG_ZERO } from '@/constant'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { useClaimAllVeNFTRewards, useGetVeNFTRewards } from '@/state/rewards'
import { VeNFT } from '@/state/veNFT'
import useUserVeNFTs from '@/state/veNFT/hooks'
import { CoinsStackedIcon, SettingsIcon } from '@/svgs'

import CatchupWarning from './CatchupWarning'
import ClaimSettingsModal from './ClaimSettingsModal'
import CurrentRewards from './currentRewards'
import NotConnected from '../NotConnected'

export default function RewardsPage() {
  const [veNft, setVeNft] = useState<VeNFT | null>(null)
  const { address: account, chainId } = useAccount()
  const { currentProject } = useProject()
  const { mutate: claimAll, isPending: isClaimAllPending } = useClaimAllVeNFTRewards()
  const { t } = useTranslation()
  const { data: protocolToken } = useProtocolToken()
  const { data: userVeNFTs, isLoading: veNFTsLoading } = useUserVeNFTs()
  const { data: veNFTRewards, isLoading: rewardsIsLoading, isFetching } = useGetVeNFTRewards({ veNft })
  const [showSettings, setShowSettings] = useState(false)
  const filteredVeNFTs = useMemo(
    () =>
      userVeNFTs?.filter(nft => nft.voting_amount?.gt(BIG_ZERO)).sort((a, b) => b.amount?.minus(a.amount).toNumber()) ||
      [],
    [userVeNFTs],
  )

  // Reset veNft when changing chains
  useEffect(() => {
    setVeNft(null)
  }, [chainId])

  const currentRewards = useMemo(
    () => [...(veNft ? filteredVeNFTs.filter(nft => nft.id === veNft.id) : []), ...(veNft ? veNFTRewards : [])],
    [veNFTRewards, veNft, filteredVeNFTs],
  )

  const totalUsd = useMemo(() => {
    if (veNft && veNFTRewards && protocolToken) {
      let total = [...veNFTRewards].reduce((sum, curr) => sum.plus(curr.totalUsd), new BigNumber(0))
      total = total.plus(veNft?.rebase_amount?.times(protocolToken?.price))
      return total
    }
    return new BigNumber(0)
  }, [veNFTRewards, veNft, protocolToken])

  // Create a unique key that changes when the data changes
  const dropdownKey = useMemo(
    () => `venft-dropdown-${userVeNFTs ? userVeNFTs.length : 'loading'}-${veNFTsLoading ? 'loading' : 'loaded'}`,
    [userVeNFTs, veNFTsLoading],
  )

  // Set the first veNFT when data is loaded
  useEffect(() => {
    if (!veNft && filteredVeNFTs.length > 0 && !veNFTsLoading) {
      setVeNft(filteredVeNFTs[0])
    }
  }, [filteredVeNFTs, veNFTsLoading, veNft])

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
        <div className='flex flex-col space-y-2'>
          <h2>{t('Rewards')}</h2>
          <p className='flex-1 text-xs text-neutral-400 lg:text-base'>
            {t('Claim Description', { symbol: currentProject.veNft.symbol })}
          </p>
        </div>
        {account && (
          <Info className='relative flex w-full justify-between bg-opacity-30 p-5 lg:w-[550px] lg:p-8'>
            {chainId === linea.id && (
              <button
                type='button'
                onClick={() => setShowSettings(true)}
                className='absolute left-0 top-0 p-2 transition-opacity hover:opacity-70'
              >
                <SettingsIcon className='h-4 w-4 stroke-primary-600' />
              </button>
            )}
            <div className='flex items-center gap-4'>
              <CoinsStackedIcon className='h-6 w-6 min-w-4 stroke-primary-600 lg:h-8 lg:w-8 lg:min-w-8' />
              <p className='text-base leading-tight lg:text-xl'>
                {t('Total Rewards:')} ${formatAmount(totalUsd)}
              </p>
            </div>
            <div className='flex items-center gap-2'>
              <TertiaryButton
                className='min-w-fit'
                onClick={() => {
                  claimAll({
                    pools: veNFTRewards,
                    veNft,
                    totalUsd,
                  })
                }}
                disabled={isClaimAllPending || totalUsd.isZero()}
              >
                {isClaimAllPending ? t('Claiming All...') : t('Claim All')}
              </TertiaryButton>
            </div>
          </Info>
        )}
      </div>
      {!account && <NotConnected />}
      {account && (
        <>
          <div className='flex items-center gap-3'>
            <VeTheDropdown
              key={dropdownKey}
              className='w-full lg:w-[250px]'
              data={
                filteredVeNFTs.length > 0
                  ? filteredVeNFTs.map(item => ({
                      ...item,
                      label: `${currentProject.veNft.symbol} #${item.id}`,
                    }))
                  : []
              }
              selected={veNft ? `${currentProject.veNft.symbol} #${veNft.id}` : ''}
              setSelected={ele => {
                if (ele?.id) {
                  setVeNft(filteredVeNFTs.find(nft => nft.id === ele.id) ?? null)
                }
              }}
              placeHolder={
                veNFTsLoading
                  ? t('Loading {{symbol}}...', { symbol: currentProject.veNft.symbol })
                  : filteredVeNFTs.length === 0
                    ? t('No {{symbol}} found', { symbol: currentProject.veNft.symbol })
                    : t('Select {{symbol}}', { symbol: currentProject.veNft.symbol })
              }
              isLocale={false}
            />
            {(rewardsIsLoading || isFetching) && veNft && <Spinner className='h-5 w-5' />}
          </div>

          <CatchupWarning veNft={veNft} />

          <CurrentRewards rewards={currentRewards} veNft={veNft} />
        </>
      )}

      <ClaimSettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  )
}
