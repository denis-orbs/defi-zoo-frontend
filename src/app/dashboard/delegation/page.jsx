'use client'

import BigNumber from 'bignumber.js'
import { useTranslations } from 'next-intl'
import React, { useEffect, useMemo, useState } from 'react'

import { Info } from '@/components/alert'
import { PrimaryButton, TertiaryButton } from '@/components/buttons/Button'
import VeTheDropdown from '@/components/dropdown/VeTheDropdown'
import IconGroup from '@/components/icongroup'
import NextImage from '@/components/image/NextImage'
import InfoBox from '@/components/infobox'
import Table from '@/components/table'
import { Paragraph, TextSubHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { useEpochTimer, useVoteEmissions } from '@/hooks/useGeneral'
import useWallet from '@/hooks/useWallet'
import { formatAmount, goToDoc } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { useAutoVoters, useManagers } from '@/state/managers/hooks'
import { usePools } from '@/state/pools'
import useUserVeNFTs, { useDelegate } from '@/state/veNFT/hooks'
import { InfoCirclePrimary } from '@/svgs'

import NotConnected from '../NotConnected'

const managerSortOptions = [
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

const autoVoterSortOptions = [
  {
    label: '',
    value: 'title',
    width: 'lg:w-[28%]',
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
  const [managerSort, setManagerSort] = useState(managerSortOptions[4])
  const [autoVoterSort, setAutoVoterSort] = useState(autoVoterSortOptions[4])
  const [managerCurrentPage, setManagerCurrentPage] = useState(1)
  const [autoVoterCurrentPage, setAutoVoterCurrentPage] = useState(1)
  const { data: managers } = useManagers()
  const { data: autoVoters } = useAutoVoters()
  const { currentProject } = useProject()
  const { data: userVeNFTs } = useUserVeNFTs()
  const { data: pools } = usePools()
  const { data: protocolToken } = useProtocolToken()
  const { days, hours, mins, epoch } = useEpochTimer()
  const { voteEmissions } = useVoteEmissions()
  const { mutateAsync: onDelegate, isPending: delegationPending } = useDelegate()
  const t = useTranslations()

  console.log(veNft)

  const filteredVeNFTs = useMemo(
    () =>
      userVeNFTs?.filter(veNFT => !veNFT.voting_amount.isZero()).sort((a, b) => b.amount?.minus(a.amount).toNumber()) ??
      [], // Filter no value NFT and sort by position size
    [userVeNFTs],
  )
  useEffect(() => {
    if (!veNft && filteredVeNFTs.length > 0) {
      setVeNft(filteredVeNFTs[0])
    }
  }, [filteredVeNFTs, veNft])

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
              className='bg-error-400 hover:bg-error-400'
              disabled={delegationPending}
              onClick={() => {
                onDelegate({ id: veNft.id, to: account })
              }}
            >
              Undelegate
            </PrimaryButton>
          ) : (
            <PrimaryButton
              disabled={delegationPending || !veNft}
              onClick={() => {
                onDelegate({ id: veNft.id, to: manager.address })
              }}
            >
              Delegate
            </PrimaryButton>
          ),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [managers, autoVoters, veNft, veNft?.delegatee, userVeNFTs, filteredVeNFTs, delegationPending],
  )

  const finalAutoVoters = useMemo(
    () =>
      autoVoters.map(autoVoter => ({
        title: (
          <div className='flex items-center justify-start gap-3'>
            <IconGroup
              className='-space-x-1'
              classNames={{
                image: 'outline-2 w-8 h-8',
              }}
              logo1={autoVoter.pool?.token0?.logoURI}
              logo2={autoVoter.pool?.token1?.logoURI}
            />
            <div className='flex flex-col'>
              <Paragraph className='text-xl font-semibold'>{autoVoter.title?.split(' ')[0]}</Paragraph>
              <Paragraph className='text-sm text-neutral-400'>{t('Single Voter')}</Paragraph>
            </div>
          </div>
        ),
        apr: <Paragraph>{formatAmount(autoVoter.voteApr ?? 0)}%</Paragraph>,
        rewards: <Paragraph>${formatAmount(autoVoter.pool?.gauge.bribeUsd ?? 0)}</Paragraph>,
        activeVotes: <Paragraph>{formatAmount(autoVoter.votingPower ?? 0)}</Paragraph>,
        totalVotes: <Paragraph>{formatAmount(autoVoter.nextEpochVotes ?? 0)}</Paragraph>,
        action:
          veNft && veNft.delegatee?.toLowerCase() === autoVoter.address?.toLowerCase() ? (
            <PrimaryButton
              className='bg-error-400 hover:bg-error-400'
              disabled={delegationPending}
              onClick={() => {
                onDelegate({ id: veNft.id, to: account })
              }}
            >
              Undelegate
            </PrimaryButton>
          ) : (
            <PrimaryButton
              disabled={delegationPending || !veNft}
              onClick={() => {
                onDelegate({ id: veNft.id, to: autoVoter.address })
              }}
            >
              Delegate
            </PrimaryButton>
          ),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [managers, autoVoters, veNft, veNft?.delegatee, userVeNFTs, filteredVeNFTs, delegationPending],
  )

  return (
    <div className='flex flex-col gap-4'>
      <h2>{t('Delegate')}</h2>
      {account ? (
        <div className='flex flex-col space-y-4'>
          <Info className='justify-between border-transparent bg-transparent lg:p-6'>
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
                filteredVeNFTs.length > 0
                  ? filteredVeNFTs.map(item => ({
                      id: item.id,
                      label: `${currentProject.veNft.symbol} #${item.id}`,
                      value: item.id,
                    }))
                  : []
              }
              selected={veNft ? `${currentProject.veNft.symbol} #${veNft.id}` : ''}
              setSelected={ele => {
                if (ele?.id) {
                  setVeNft(filteredVeNFTs.find(nft => nft.id === ele.id) ?? null)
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
          <p className='text-2xl font-semibold'>Managers</p>
          <Table
            sortOptions={managerSortOptions}
            data={finalManagers}
            tableBasic
            sort={managerSort}
            setSort={setManagerSort}
            currentPage={managerCurrentPage}
            setCurrentPage={setManagerCurrentPage}
          />
          {finalAutoVoters.length > 0 && (
            <>
              <p className='text-2xl font-semibold'>Auto-voters</p>
              <Table
                sortOptions={autoVoterSortOptions}
                data={finalAutoVoters}
                tableBasic
                sort={autoVoterSort}
                setSort={setAutoVoterSort}
                currentPage={autoVoterCurrentPage}
                setCurrentPage={setAutoVoterCurrentPage}
              />
            </>
          )}
        </div>
      ) : (
        <NotConnected />
      )}
    </div>
  )
}
