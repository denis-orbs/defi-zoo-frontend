'use client'

import BigNumber from 'bignumber.js'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Warning } from '@/components/alert'
import VeTheDropdown from '@/components/dropdown/VeTheDropdown'
import InfoBox from '@/components/infobox'
import Selection from '@/components/selection'
import { useProject } from '@/context/ProjectProvider'
import { useEpochTimer, useVoteEmissions } from '@/hooks/useGeneral'
import useWallet from '@/hooks/useWallet'
import { formatAmount, goToDoc } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { useAutoVoters, useManagers } from '@/state/managers/hooks'
import { usePools } from '@/state/pools'
import useUserVeNFTs, { useDelegate } from '@/state/veNFT/hooks'
import { WarningIcon } from '@/svgs'

import DelegationTable from './DelegationTable'

export default function DelegationPage() {
  const [veNftId, setVeNftId] = useState(null)
  const { account, chainId } = useWallet()
  const [managerSort, setManagerSort] = useState({ value: 'activeVotes' })
  const [autoVoterSort, setAutoVoterSort] = useState({ value: 'activeVotes' })
  const [managerCurrentPage, setManagerCurrentPage] = useState(1)
  const [autoVoterCurrentPage, setAutoVoterCurrentPage] = useState(1)
  const [view, setView] = useState('managers')
  const { data: managers } = useManagers()
  const { data: autoVoters } = useAutoVoters()
  const { currentProject } = useProject()
  const { data: userVeNFTs } = useUserVeNFTs()
  const { data: pools } = usePools()
  const { data: protocolToken } = useProtocolToken()
  const { days, hours, mins, epoch } = useEpochTimer()
  const { voteEmissions } = useVoteEmissions()
  const { mutateAsync: onDelegate, isPending: delegationPending } = useDelegate()
  const { t } = useTranslation()

  const filteredVeNFTs = useMemo(
    () =>
      userVeNFTs?.filter(veNFT => !veNFT.voting_amount.isZero()).sort((a, b) => b.amount?.minus(a.amount).toNumber()) ??
      [],
    [userVeNFTs],
  )

  const veNft = useMemo(
    () => filteredVeNFTs.find(nft => nft.id === veNftId) ?? filteredVeNFTs[0] ?? null,
    [filteredVeNFTs, veNftId],
  )

  useEffect(() => {
    if (chainId) {
      setVeNftId(null)
    }
  }, [chainId])

  useEffect(() => {
    if (filteredVeNFTs.length > 0 && veNftId === null) {
      setVeNftId(filteredVeNFTs[0].id)
    }
  }, [filteredVeNFTs, veNftId])

  const avgApr = useMemo(() => {
    if (pools && pools.length > 0 && protocolToken) {
      const totalBribe = pools.reduce((sum, cur) => sum.plus(cur.gauge.bribeUsd), new BigNumber(0))
      const totalWeight = pools.reduce((sum, cur) => sum.plus(cur.gauge.weight), new BigNumber(0))
      const totalVoteUsd = totalWeight.times(protocolToken.price)
      return totalVoteUsd.isZero() ? 0 : totalBribe.times(52).div(totalVoteUsd).times(100)
    }
    return new BigNumber(0)
  }, [pools, protocolToken])

  const totalInfo = useMemo(
    () => [
      {
        title: `${t('Your ')} ${currentProject?.veNft?.name || 'veNFT'} ${t('Balance')}`,
        data: veNft ? formatAmount(veNft.voting_amount) : '-',
      },
      {
        title: t('Emissions / % of Vote'),
        data: `$${formatAmount(voteEmissions)}`,
      },
      {
        title: t('Average Voting APR'),
        data: `${formatAmount(avgApr)}%`,
      },
      {
        title: t('Epoch {{epoch}} Ends In', { epoch: epoch.toString() }),
        data: `${days}d ${hours}h ${mins}m`,
      },
    ],
    [currentProject?.veNft?.name, veNft, voteEmissions, avgApr, epoch, days, hours, mins, t],
  )

  const viewSelections = useMemo(
    () => [
      {
        label: t('Managers'),
        active: view === 'managers',
        onClickHandler: () => setView('managers'),
      },
      {
        label: t('Auto-voters'),
        active: view === 'autovoters',
        onClickHandler: () => setView('autovoters'),
      },
    ],
    [view, t],
  )

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-2'>
        <h2>{t('Delegate')}</h2>
        <p className='flex-1 text-xs text-neutral-400 lg:text-base'>
          {t('Delegation description', { symbol: currentProject?.veNft?.symbol || 'veNFT' })}{' '}
          <button
            type='button'
            className='text-primary-600 hover:underline'
            onClick={() => goToDoc(currentProject?.socials?.docs)}
          >
            {t('Learn more')}
          </button>
        </p>
      </div>

      {/* Dashboard Header */}
      <div className='flex flex-col-reverse items-center gap-y-3 lg:flex-row lg:justify-between lg:gap-2'>
        <div className='flex w-full flex-col items-start gap-3 lg:max-w-[520px] lg:flex-row lg:items-center lg:gap-2'>
          <VeTheDropdown
            className='w-full lg:w-[220px]'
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
                setVeNftId(ele.id)
              }
            }}
            placeHolder={`Select ${currentProject.veNft.symbol}`}
            isLocale={false}
          />
          {autoVoters?.length > 0 && (
            <div className='hidden lg:flex lg:items-center'>
              <Selection className='h-[52px] w-[280px]' data={viewSelections} isFull isTall />
            </div>
          )}
        </div>
        <InfoBox arr={totalInfo} className='mt-4 w-full lg:mt-0 lg:w-[85%] xl:w-[90%]' />
      </div>

      {/* View Selection - Mobile Only */}
      {autoVoters?.length > 0 && (
        <div className='w-full lg:hidden'>
          <Selection className='h-[52px] w-full' data={viewSelections} isFull isTall />
        </div>
      )}

      {view === 'managers' &&
        currentProject?.chain?.id === 59144 &&
        veNft &&
        managers &&
        (() => {
          const ichiManager = managers.find(manager => manager?.title?.toLowerCase() === 'ichi')
          const isDelegatedToIchi = ichiManager && veNft.delegatee?.toLowerCase() === ichiManager.address?.toLowerCase()

          return isDelegatedToIchi ? (
            <Warning className='mb-3 py-3'>
              <WarningIcon className='h-6 w-6' />
              <p className='text-sm'>{t('Delegation is not available for Ichi. Please undelegate your veNFT.')}</p>
              <button
                type='button'
                onClick={() =>
                  window.open(
                    'https://discord.com/channels/1344066815025872937/1346124079123533956/1387156087936909433',
                    '_blank',
                  )
                }
                className='cursor-pointer text-sm underline'
              >
                {t('Learn more')}
              </button>
            </Warning>
          ) : null
        })()}

      {/* Tables */}
      <div className='w-full overflow-hidden'>
        {view === 'managers' ? (
          <DelegationTable
            type='managers'
            data={managers || []}
            sort={managerSort}
            setSort={setManagerSort}
            currentPage={managerCurrentPage}
            setCurrentPage={setManagerCurrentPage}
            veNft={veNft}
            account={account}
            delegationPending={delegationPending}
            onDelegate={onDelegate}
            currentProject={currentProject}
          />
        ) : (
          autoVoters?.length > 0 && (
            <DelegationTable
              type='autovoters'
              data={autoVoters}
              sort={autoVoterSort}
              setSort={setAutoVoterSort}
              currentPage={autoVoterCurrentPage}
              setCurrentPage={setAutoVoterCurrentPage}
              veNft={veNft}
              account={account}
              delegationPending={delegationPending}
              onDelegate={onDelegate}
              currentProject={currentProject}
            />
          )
        )}
      </div>
    </div>
  )
}
