'use client'

import BigNumber from 'bignumber.js'
import { useTranslations } from 'next-intl'
import React, { useEffect, useMemo, useState } from 'react'

import { Info } from '@/components/alert'
import { PrimaryButton, TertiaryButton } from '@/components/buttons/Button'
import VeTheDropdown from '@/components/dropdown/VeTheDropdown'
import NextImage from '@/components/image/NextImage'
import InfoBox from '@/components/infobox'
import Table from '@/components/table'
import { Paragraph, TextSubHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { useEpochTimer, useVoteEmissions } from '@/hooks/useGeneral'
import useWallet from '@/hooks/useWallet'
import { formatAmount, goToDoc } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { useManagers } from '@/state/managers/hooks'
import { usePools } from '@/state/pools'
import useUserVeNFTs, { useDelegate } from '@/state/veNFT/hooks'
import { InfoCirclePrimary } from '@/svgs'

import NotConnected from '../NotConnected'

const sortOptions = [
  {
    label: '',
    value: 'alm',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: '',
    value: 'voted',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: 'APR',
    value: 'apr',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: 'Rewards',
    value: 'rewards',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: 'Active Votes',
    value: 'activeVotes',
    width: 'lg:w-[14%]',
    disabled: false,
  },
  {
    label: 'Total Votes',
    value: 'totalVotes',
    width: 'lg:w-[14%]',
    disabled: true,
  },
  {
    label: '',
    value: 'action',
    width: 'lg:flex-1',
    disabled: true,
  },
]

export default function DelegationPage() {
  const [veNft, setVeNft] = useState(null)
  const { account, chainId } = useWallet()
  const [sort, setSort] = useState(sortOptions[4])
  const [currentPage, setCurrentPage] = useState(1)
  const { data: managers } = useManagers()
  const { currentProject } = useProject()
  const { data: userVeNFTs } = useUserVeNFTs()
  const { data: pools } = usePools()
  const { data: protocolToken } = useProtocolToken()
  const { days, hours, mins, epoch } = useEpochTimer()
  const { voteEmissions } = useVoteEmissions()
  const { mutateAsync: onDelegate, isPending: delegationPending } = useDelegate()
  const t = useTranslations()
  const isDelegatedToManager = useMemo(
    () => managers.find(man => man.address?.toLowerCase() === veNft?.delegatee?.toLowerCase()),
    [veNft, managers],
  )

  const filteredVeTHEs = useMemo(
    () =>
      userVeNFTs.filter(veNFT => !veNFT.voting_amount.isZero()).sort((a, b) => b.amount?.minus(a.amount).toNumber()) ??
      [], // Filter no value NFT and sort by position size
    [userVeNFTs],
  )
  useEffect(() => {
    if (!veNft && filteredVeTHEs.length > 0) {
      setVeNft(filteredVeTHEs[0])
    }
  }, [filteredVeTHEs, veNft])

  useEffect(() => {
    setVeNft(null)
  }, [chainId])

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
        title: `${t('Your ')} ${currentProject.veNft.name} ${t('Balance')}`,
        data: veNft ? formatAmount(veNft.voting_amount) : '-',
      },
      {
        title: t('Emissions / % of Vote'),
        data: `$${formatAmount(voteEmissions)}`,
      },
      {
        title: 'Average Voting APR',
        data: `${formatAmount(avgApr)}%`,
      },
      {
        title: `Epoch ${epoch} Ends In`,
        data: `${days}d ${hours}h ${mins}m`,
      },
    ],
    [t, currentProject.veNft, veNft, voteEmissions, avgApr, epoch, days, hours, mins],
  )

  const finalManagers = useMemo(
    () =>
      managers.map(manager => ({
        alm: (
          <div className='flex items-center justify-start'>
            <NextImage className='max-h-6' src={`/images/delegation/${manager.logo}`} alt='manager logo' />
          </div>
        ),
        voted: (
          <div className='flex flex-col'>
            <Paragraph className={manager.voted ? 'text-success-500' : 'text-error-500'}>
              {manager.votedCurrentEpoch ? t('Voted') : t('Vote Pending')}
            </Paragraph>
          </div>
        ),
        apr: (
          <div className='flex flex-col'>
            <Paragraph>{formatAmount(manager.votedCurrentEpoch ? manager.voteApr : 0)}%</Paragraph>
            <a
              className={` ${!currentProject.socials.analyticsUrl && 'hidden'} hover:text-themeOrangeLight text-xs text-white hover:underline`}
              href={currentProject.socials.analyticsUrl + manager.analyticsId}
              target='_blank'
              rel='noreferrer'
            >
              <TextSubHeading className='underline'>More Info</TextSubHeading>
            </a>
          </div>
        ),
        rewards: (
          <div className='flex flex-col'>
            <Paragraph>${formatAmount(0)}</Paragraph>
          </div>
        ),
        activeVotes: <Paragraph>{formatAmount(manager.epochVotes)}</Paragraph>,
        totalVotes: <Paragraph>{formatAmount(manager.votingPower)}</Paragraph>,
        action:
          veNft && veNft.delegatee?.toLowerCase() === manager.address.toLowerCase() ? (
            <PrimaryButton
              disabled={delegationPending}
              onClick={() => {
                onDelegate({ id: veNft.id, to: account })
              }}
            >
              Undelegate
            </PrimaryButton>
          ) : (
            <PrimaryButton
              disabled={delegationPending || isDelegatedToManager}
              onClick={() => {
                onDelegate({ id: veNft.id, to: manager.address })
              }}
            >
              Delegate
            </PrimaryButton>
          ),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [managers, veNft, filteredVeTHEs],
  )

  return (
    <div className='flex flex-col gap-4'>
      <h2>{t('Delegate')}</h2>
      {account ? (
        <div className='flex flex-col space-y-4'>
          <Info className='justify-between bg-primary-900/20 lg:p-6'>
            <div className='flex items-center space-x-4'>
              <InfoCirclePrimary className='h-4 w-4 min-w-4 lg:h-8 lg:w-8 lg:min-w-8' />
              <p className='text-xs md:text-base'>
                Delegate your veLYNX voting power, eliminating the requirement for weekly voting. Enjoy a seamless
                'set-and-forget' mechanic.
              </p>
            </div>
            <TertiaryButton
              className='min-w-fit text-xs md:text-base'
              // TODO: Update to dynamic docs
              onClick={() => goToDoc(currentProject.socials.docs)}
            >
              {t('Learn More')}
            </TertiaryButton>
          </Info>
          <div className='flex flex-col-reverse items-center gap-y-3 lg:flex-row lg:justify-between'>
            <VeTheDropdown
              className='w-full lg:w-[220px]'
              data={
                filteredVeTHEs.length > 0
                  ? filteredVeTHEs.map(item => ({
                      id: item.id,
                      label: `${currentProject.veNft.symbol} #${item.id}`,
                      value: item.id,
                    }))
                  : []
              }
              selected={veNft ? `${currentProject.veNft.symbol} #${veNft.id}` : ''}
              setSelected={ele => {
                if (ele?.id) {
                  setVeNft(filteredVeTHEs.find(nft => nft.id === ele.id) ?? null)
                }
              }}
              placeHolder={`Select ${currentProject.veNft.symbol}`}
              isLocale={false}
              isApproved
              approvedId={veNft?.id}
              setApprovedId={setVeNft}
            />
            <InfoBox arr={totalInfo} className='mt-4 w-full lg:mt-0 lg:w-[70%] xl:w-2/3' />
          </div>
          <Table
            sortOptions={sortOptions}
            data={finalManagers}
            tableBasic
            sort={sort}
            setSort={setSort}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </div>
      ) : (
        <NotConnected />
      )}
    </div>
  )
}
