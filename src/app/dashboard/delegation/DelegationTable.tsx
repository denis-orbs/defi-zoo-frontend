/**
 * @i18n
 * delegationTable.voted
 * delegationTable.vote_pending
 * delegationTable.single_voter
 * delegationTable.delegate
 * delegationTable.undelegate
 * delegationTable.status
 * delegationTable.apr
 * delegationTable.rewards
 * delegationTable.active_votes
 * delegationTable.total_votes
 */

'use client'

import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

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
    if (type === 'managers') {
      return data.map(manager => ({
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
              {manager?.votedCurrentEpoch ? t('delegationTable.voted') : t('delegationTable.vote_pending')}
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
        action: ['defiedge', 'clipfinance'].includes(manager?.title) ? (
          <PrimaryButton disabled className='w-full lg:w-auto'>
            {t('delegationTable.delegate')}
          </PrimaryButton>
        ) : veNft && veNft.delegatee?.toLowerCase() === manager?.address?.toLowerCase() ? (
          <TertiaryButton
            className='w-full lg:w-auto'
            disabled={delegationPending}
            onClick={() => {
              onDelegate({ id: veNft.id, to: account })
            }}
          >
            {t('delegationTable.undelegate')}
          </TertiaryButton>
        ) : (
          <PrimaryButton
            className='w-full lg:w-auto'
            disabled={delegationPending || !veNft}
            onClick={() => {
              onDelegate({ id: veNft.id, to: manager?.address })
            }}
          >
            {t('delegationTable.delegate')}
          </PrimaryButton>
        ),
        manager,
      }))
    }

    // Autovoters table data
    return data.map(autoVoter => ({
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
            <Paragraph className='text-sm text-neutral-400'>{t('delegationTable.single_voter')}</Paragraph>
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
            {t('delegationTable.undelegate')}
          </TertiaryButton>
        ) : (
          <PrimaryButton
            className='w-full lg:w-auto'
            disabled={delegationPending || !veNft}
            onClick={() => {
              onDelegate({ id: veNft.id, to: autoVoter?.address })
            }}
          >
            {t('delegationTable.delegate')}
          </PrimaryButton>
        ),
      autoVoter,
    }))
  }, [data, type, veNft, account, delegationPending, onDelegate, currentProject?.socials?.analyticsUrl, t])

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
