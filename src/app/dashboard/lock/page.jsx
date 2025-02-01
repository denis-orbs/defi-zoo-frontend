'use client'

import dayjs from 'dayjs'
import { useTranslations } from 'next-intl'
import React, { useMemo, useState } from 'react'
import { useAccount } from 'wagmi'

import { Info } from '@/components/alert'
import { EmphasisButton, PrimaryButton, SecondaryButton, TertiaryButton } from '@/components/buttons/Button'
import Highlight from '@/components/highlight'
import Spinner from '@/components/spinner'
import Table from '@/components/table'
import { Paragraph, TextHeading, TextSubHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { truncateEthAddress } from '@/lib/helper'
import { formatAmount, goToDoc } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { useAutoVoters, useManagers } from '@/state/managers/hooks'
import useUserVeNFTs, { useWithdrawVeNFTLock } from '@/state/veNFT/hooks'
import { InfoCirclePrimary, InfoCircleWhite } from '@/svgs'

import CreateLockModal from './createLockModal'
import ManageModal from './manageModal'
import NotConnected from '../NotConnected'

export default function LockPage() {
  const [sort, setSort] = useState({})
  const [currentPage, setCurrentPage] = useState(1)
  const { address: account } = useAccount()
  const { data: veNFTs, isLoading } = useUserVeNFTs()
  const { data: managers } = useManagers()
  const { data: autoVoters } = useAutoVoters()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isManageOpen, setIsManageOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const { data: protocolToken } = useProtocolToken()
  const selected = useMemo(() => veNFTs.find(veTHE => veTHE.id === selectedId), [veNFTs, selectedId])
  const { mutate: withdrawLock, isPending: isWithdrawPending } = useWithdrawVeNFTLock()
  const { currentProject } = useProject()
  const t = useTranslations()

  const sortOptions = [
    {
      label: `${currentProject.veNft.symbol} ID`,
      value: 'id',
      width: 'lg:w-[18%]',
      isDesc: true,
    },
    {
      label: 'Lock Value',
      value: 'value',
      width: 'lg:w-[18%]',
      isDesc: true,
    },
    {
      label: 'Locked Amount',
      value: 'amount',
      width: 'lg:w-[18%]',
      isDesc: true,
    },
    {
      label: 'Lock Expire',
      value: 'expire',
      width: 'lg:w-[18%]',
      isDesc: true,
    },
    {
      label: 'Delegated',
      value: 'delegated',
      width: 'lg:flex-1',
      isDesc: true,
    },
    {
      label: '',
      value: 'action',
      width: 'lg:w-[150px]',
      disabled: true,
    },
  ]

  const sortedData = useMemo(
    () =>
      veNFTs.sort((a, b) => {
        let res
        switch (sort.value) {
          case 'id':
            res = (a.id - b.id) * (sort.isDesc ? -1 : 1)
            break
          case 'value': {
            res = a.voting_amount
              .minus(b.voting_amount)
              .times(sort.isDesc ? -1 : 1)
              .toNumber()
            break
          }
          case 'amount': {
            res = a.amount
              .minus(b.amount)
              .times(sort.isDesc ? -1 : 1)
              .toNumber()
            break
          }
          case 'expire':
            res = (a.lockedEnd - b.lockedEnd) * (sort.isDesc ? -1 : 1)
            break
          case 'delegated': {
            const aDelegated = a.delegatee && a.delegatee.toLowerCase() !== account?.toLowerCase()
            const bDelegated = b.delegatee && b.delegatee.toLowerCase() !== account?.toLowerCase()
            res = (aDelegated - bDelegated) * (sort.isDesc ? -1 : 1)
            break
          }
          default:
            break
        }
        return res
      }),
    [veNFTs, sort, account],
  )

  const finalVeTHEs = useMemo(
    () =>
      sortedData.map(veTHE => ({
        id: <Paragraph>{veTHE.id}</Paragraph>,
        value: (
          <div className='flex flex-col'>
            <Paragraph>{formatAmount(veTHE.voting_amount)}</Paragraph>
            <TextSubHeading>${formatAmount(veTHE.voting_amount.times(protocolToken?.price ?? 0))}</TextSubHeading>
          </div>
        ),
        amount: (
          <div className='flex flex-col'>
            <Paragraph>{formatAmount(veTHE.amount)}</Paragraph>
            <TextSubHeading>${formatAmount(veTHE.amount.times(protocolToken?.price ?? 0))}</TextSubHeading>
          </div>
        ),
        expire: (
          <div className='flex flex-col'>
            <Paragraph>
              {veTHE.expire <= 0 ? 'Permanent Lock' : dayjs(veTHE.lockEnd * 1000).format('MM/DD/YYYY')}
            </Paragraph>
            <TextSubHeading>
              {veTHE.expire <= 0
                ? ''
                : veTHE.expire > 0
                  ? t('Expires in [x] days', { x: veTHE.expire })
                  : `Expired ${veTHE.expire * -1} days ago`}
            </TextSubHeading>
          </div>
        ),
        delegated: (
          <Paragraph
            className={
              veTHE.delegatee && veTHE.delegatee.toLowerCase() !== account?.toLowerCase()
                ? 'text-success-600'
                : 'text-error-600'
            }
          >
            {veTHE.delegatee.toLowerCase() === account?.toLowerCase()
              ? t('Not Delegated')
              : ([...managers, ...autoVoters]
                  .find(man => man.address.toLowerCase() === veTHE.delegatee.toLowerCase())
                  ?.title?.split(' ')[0]
                  .toUpperCase() ?? truncateEthAddress(veTHE.delegatee))}
          </Paragraph>
        ),
        action: veTHE.voting_amount.isZero() ? (
          <SecondaryButton
            disabled={isWithdrawPending}
            onClick={() => {
              withdrawLock({ veNFT: veTHE })
            }}
          >
            {isWithdrawPending ? t('Withdrawing...') : t('Withdraw')}
          </SecondaryButton>
        ) : (
          <EmphasisButton
            className='w-full lg:w-fit'
            onClick={() => {
              setSelectedId(veTHE.id)
              setIsManageOpen(true)
            }}
          >
            {t('Manage')}
          </EmphasisButton>
        ),
      })),
    [sortedData, protocolToken, t, account, withdrawLock, isWithdrawPending, managers, autoVoters],
  )

  const openModal = () => {
    setIsCreateOpen(true)
  }

  return (
    <div className='flex flex-col gap-4'>
      <h2>{t('Lock')}</h2>
      {account ? (
        <div className='flex flex-col'>
          <Info className='justify-between bg-primary-900/20 lg:p-6'>
            <InfoCirclePrimary className='h-4 w-4 min-w-4 lg:h-8 lg:w-8 lg:min-w-8' />
            <p>
              Lock {currentProject.branding.tokenName} into {currentProject.veName} to earn and govern. Vote with
              {currentProject.veName} to earn voting incentives and trading fees. {currentProject.veName} can be
              transferred, merged and split. You can hold multiple positions.
            </p>
            <TertiaryButton className='min-w-fit' onClick={() => goToDoc(currentProject.socials.docs)}>
              {t('Learn More')}
            </TertiaryButton>
          </Info>
          <div className='mb-4 mt-10 flex items-center justify-between'>
            <TextHeading className='text-xl'>{t('Locked Positions')}</TextHeading>
            {veNFTs.length > 0 && <PrimaryButton onClick={openModal}>{t('Create Lock')}</PrimaryButton>}
          </div>
          {isLoading ? (
            <div className='flex w-full flex-col items-center justify-center gap-4 px-6 py-[120px]'>
              <Spinner />
            </div>
          ) : veNFTs.length > 0 ? (
            <Table
              sortOptions={sortOptions}
              data={finalVeTHEs}
              sort={sort}
              setSort={setSort}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
            />
          ) : (
            <div className='flex w-full flex-col items-center justify-center gap-4 px-6 py-[120px]'>
              <Highlight>
                <InfoCircleWhite className='h-4 w-4' />
              </Highlight>
              <div className='flex flex-col items-center gap-3'>
                <h2>No {currentProject.veNft.symbol} found</h2>
                <Paragraph className='mt-3 text-center'>{t('You have no voting power')}</Paragraph>
              </div>
              <PrimaryButton onClick={openModal}>Get {currentProject.veNft.symbol}</PrimaryButton>
            </div>
          )}
        </div>
      ) : (
        <NotConnected />
      )}
      <CreateLockModal popup={isCreateOpen} setPopup={setIsCreateOpen} protocolToken={protocolToken} />
      <ManageModal veTHE={selected} popup={isManageOpen} setPopup={setIsManageOpen} protocolToken={protocolToken} />
    </div>
  )
}
