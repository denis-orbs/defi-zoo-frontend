/**
 * @i18n
 * voted
 * vote_pending
 * single_voter
 * delegate
 * undelegate
 * status
 * apr
 * rewards
 * active_votes
 * total_votes
 */

'use client'

import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useChainId } from 'wagmi'

import AprDisplay from '@/components/apr'
import { PrimaryButton, TertiaryButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import NextImage from '@/components/image/NextImage'
import Table from '@/components/table'
import { Paragraph } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { InfoIcon } from '@/svgs'

interface DelegationTableProps {
  type: 'managers' | 'autovoters'
  data: any[]
  sort: any
  setSort: (sort: any) => void
  currentPage: number
  setCurrentPage: (page: number) => void
  veNft: any
  account: string
  delegationPending: boolean
  onDelegate: (params: { id: string; to: string }) => void
  currentProject?: any
}

export default function DelegationTable({
  type,
  data,
  sort,
  setSort,
  currentPage,
  setCurrentPage,
  veNft,
  account,
  delegationPending,
  onDelegate,
  currentProject,
}: DelegationTableProps) {
  const { t } = useTranslation()
  const chainId = useChainId()

  const managerSortOptions = [
    {
      label: '',
      value: 'alm',
      width: 'lg:w-[14%]',
      disabled: true,
    },
    {
      label: t('Status'),
      value: 'voted',
      width: 'lg:w-[14%]',
      disabled: true,
    },
    {
      label: t('APR'),
      value: 'apr',
      width: 'lg:w-[14%]',
      disabled: true,
    },
    {
      label: t('Rewards'),
      value: 'rewards',
      width: 'lg:w-[14%]',
      disabled: true,
    },
    {
      label: t('Active Votes'),
      value: 'activeVotes',
      width: 'lg:w-[14%]',
      disabled: false,
    },
    {
      label: t('Total Votes'),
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
      label: t('APR'),
      value: 'apr',
      width: 'lg:w-[14%]',
      disabled: true,
    },
    {
      label: t('Rewards'),
      value: 'rewards',
      width: 'lg:w-[14%]',
      disabled: true,
    },
    {
      label: t('Active Votes'),
      value: 'activeVotes',
      width: 'lg:w-[28%]',
      disabled: false,
    },
    {
      label: '',
      value: 'action',
      width: 'lg:flex-1',
      disabled: true,
    },
  ]

  const tableData = useMemo(() => {
    // Filter out non-delegable partners unless user is currently delegated to them
    const filteredData = data.filter(item => {
      if (type === 'managers') {
        const nonDelegablePartners = ['defiedge', 'clipfinance']
        // Only filter out ichi on chain 59144
        if (chainId === 59144) {
          nonDelegablePartners.push('ichi')
        }

        const isNonDelegable = nonDelegablePartners.includes(item?.title?.toLowerCase())
        const isCurrentlyDelegated = veNft && veNft.delegatee?.toLowerCase() === item?.address?.toLowerCase()

        // Show if it's delegable OR if user is currently delegated to it
        return !isNonDelegable || isCurrentlyDelegated
      }

      // For autovoters, show all (no filtering needed based on the conversation)
      return true
    })

    if (type === 'managers') {
      return filteredData.map(manager => ({
        alm: (
          <div className='flex items-center justify-start'>
            <NextImage
              className='max-h-6'
              src={`/images/delegation/${manager?.logo || 'default.png'}`}
              alt='manager logo'
            />
          </div>
        ),
        voted: (
          <div className='flex flex-col'>
            <Paragraph className={manager?.voted ? 'text-primary-400' : ''}>
              {manager?.votedCurrentEpoch ? t('voted') : t('vote_pending')}
            </Paragraph>
          </div>
        ),
        apr: (
          <div className='flex flex-col'>
            <div className='flex items-center gap-1'>
              <AprDisplay apr={`${formatAmount(manager?.votedCurrentEpoch ? manager?.voteApr : 0, true)}%`} />
              {currentProject?.socials?.analyticsUrl && manager?.analyticsId && (
                <a
                  className='hover:text-themeOrangeLight'
                  href={`${currentProject.socials.analyticsUrl}${manager.analyticsId}`}
                  target='_blank'
                  rel='noreferrer'
                >
                  <InfoIcon className='size-4 stroke-neutral-400 hover:stroke-neutral-200' />
                </a>
              )}
            </div>
          </div>
        ),
        rewards: (
          <div className='flex flex-col'>
            <Paragraph>${manager?.votedCurrentEpoch ? formatAmount(manager?.allBribeUsd) : 0}</Paragraph>
          </div>
        ),
        activeVotes: <Paragraph>{formatAmount(manager?.epochVotes)}</Paragraph>,
        totalVotes: <Paragraph>{formatAmount(manager?.votingPower || 0)}</Paragraph>,
        action:
          veNft && veNft.delegatee?.toLowerCase() === manager?.address?.toLowerCase() ? (
            <TertiaryButton
              className='w-full py-3 lg:w-auto'
              disabled={delegationPending}
              onClick={() => {
                onDelegate({ id: veNft.id, to: account })
              }}
            >
              {t('undelegate')}
            </TertiaryButton>
          ) : (
            <PrimaryButton
              className='w-full lg:w-auto'
              disabled={
                delegationPending ||
                !veNft ||
                ['defiedge', 'clipfinance'].includes(manager?.title?.toLowerCase()) ||
                (chainId === 59144 && manager?.title?.toLowerCase() === 'ichi')
              }
              onClick={() => {
                onDelegate({ id: veNft.id, to: manager?.address })
              }}
            >
              {t('delegate')}
            </PrimaryButton>
          ),
        manager,
      }))
    }

    // Autovoters table data
    return filteredData.map(autoVoter => ({
      title: (
        <div className='flex items-center justify-start gap-3'>
          <IconGroup
            className='-space-x-1'
            classNames={{
              image: 'outline-2 w-8 h-8',
            }}
            logo1={autoVoter?.pool?.token0?.logoURI}
            logo2={autoVoter?.pool?.token1?.logoURI}
          />
          <div className='flex flex-col'>
            <Paragraph className='text-xl font-semibold'>{autoVoter?.title?.split(' ')[0] || ''}</Paragraph>
            <Paragraph className='text-sm text-neutral-400'>{t('single_voter')}</Paragraph>
          </div>
        </div>
      ),
      apr: <AprDisplay apr={`${formatAmount(autoVoter?.voteApr)}%`} />,
      rewards: <Paragraph>${formatAmount(autoVoter?.pool?.gauge?.bribeUsd)}</Paragraph>,
      activeVotes: <Paragraph>{formatAmount(autoVoter?.votingPower)}</Paragraph>,
      action:
        veNft && veNft.delegatee?.toLowerCase() === autoVoter?.address?.toLowerCase() ? (
          <TertiaryButton
            className='w-full lg:w-auto'
            disabled={delegationPending}
            onClick={() => {
              onDelegate({ id: veNft.id, to: account })
            }}
          >
            {t('undelegate')}
          </TertiaryButton>
        ) : (
          <PrimaryButton
            className='w-full lg:w-auto'
            disabled={delegationPending || !veNft}
            onClick={() => {
              onDelegate({ id: veNft.id, to: autoVoter?.address })
            }}
          >
            {t('delegate')}
          </PrimaryButton>
        ),
      autoVoter,
    }))
  }, [data, type, veNft, account, delegationPending, onDelegate, currentProject?.socials?.analyticsUrl, chainId, t])

  return (
    <Table
      sortOptions={type === 'managers' ? managerSortOptions : autoVoterSortOptions}
      data={tableData}
      sort={sort}
      setSort={setSort}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      className='overflow-x-auto lg:overflow-x-visible'
    />
  )
}
