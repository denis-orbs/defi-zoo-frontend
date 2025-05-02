'use client'

import dayjs from 'dayjs'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount, useChainId } from 'wagmi'

import { EmphasisButton, PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import Highlight from '@/components/highlight'
import Spinner from '@/components/spinner'
import Table from '@/components/table'
import { Paragraph, TextHeading, TextSubHeading } from '@/components/typography'
import { getBlockExplorerUrl } from '@/config/chains'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount, goToDoc } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { useAutoVoters, useManagers } from '@/state/managers/hooks'
import useUserVeNFTs, { useWithdrawVeNFTLock } from '@/state/veNFT/hooks'
import { InfoCircleWhite } from '@/svgs'

import CreateLockModal from './createLockModal'
import ManageModal from './manageModal'
import NotConnected from '../NotConnected'

export default function LockPage() {
  const [sort, setSort] = useState({})
  const [currentPage, setCurrentPage] = useState(1)
  const { address: account } = useAccount()
  const chainId = useChainId()
  const { data: managers } = useManagers()
  const { data: autoVoters } = useAutoVoters()
  const { data: veNFTs, isLoading } = useUserVeNFTs()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isManageOpen, setIsManageOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const { data: protocolToken } = useProtocolToken()
  const selected = useMemo(() => veNFTs.find(veNFT => veNFT.id === selectedId), [veNFTs, selectedId])
  const { mutate: withdrawLock, isPending: isWithdrawPending } = useWithdrawVeNFTLock()
  const { currentProject } = useProject()
  const { t } = useTranslation()

  const sortOptions = [
    {
      label: `${currentProject?.veNft?.symbol} ID`,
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
      veNFTs
        .filter(veNFT => veNFT.amount.gt(0))
        .sort((a, b) => {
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
              res = (a.lockEnd - b.lockEnd) * (sort.isDesc ? -1 : 1)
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

  const finalVeNFTs = useMemo(
    () =>
      sortedData.map(veNFT => ({
        id: <Paragraph>{veNFT.id}</Paragraph>,
        value: (
          <div className='flex flex-col'>
            <Paragraph>{formatAmount(veNFT.voting_amount)}</Paragraph>
            <TextSubHeading className='text-neutral-400'>
              ${formatAmount(veNFT.voting_amount.times(protocolToken?.price ?? 0))}
            </TextSubHeading>
          </div>
        ),
        amount: (
          <div className='flex flex-col'>
            <Paragraph>{formatAmount(veNFT.amount)}</Paragraph>
            <TextSubHeading className='text-neutral-400'>
              ${formatAmount(veNFT.amount.times(protocolToken?.price ?? 0))}
            </TextSubHeading>
          </div>
        ),
        expire: (
          <div className='flex flex-col'>
            <Paragraph>
              {veNFT.voting_amount.isZero()
                ? t('Unlocked')
                : veNFT.isPermanent
                  ? t('Permanent Lock')
                  : dayjs(veNFT.lockEnd * 1000).format('MM/DD/YYYY')}
            </Paragraph>
            <TextSubHeading className='text-neutral-400'>
              {veNFT.voting_amount.isZero()
                ? t('Available for withdrawal')
                : veNFT.isPermanent
                  ? ''
                  : veNFT.expire > 0
                    ? t('Expires in [x] days', { x: veNFT.expire })
                    : veNFT.diffDates}
            </TextSubHeading>
          </div>
        ),
        delegated: (
          <div className='flex flex-col gap-1'>
            <Paragraph
              className={
                veNFT.delegatee && veNFT.delegatee.toLowerCase() !== account?.toLowerCase()
                  ? (() => {
                      const manager = managers?.find(
                        m => m.address.toLowerCase() === veNFT.delegatee.toLowerCase(),
                      )?.title
                      const isAutoVoter = autoVoters?.some(
                        av => av.address?.toLowerCase() === veNFT.delegatee.toLowerCase(),
                      )
                      return manager || isAutoVoter ? 'text-primary-600' : 'text-neutral-400'
                    })()
                  : 'text-neutral-400'
              }
            >
              {veNFT.delegatee && veNFT.delegatee.toLowerCase() !== account?.toLowerCase()
                ? (() => {
                    const manager = managers?.find(
                      m => m.address.toLowerCase() === veNFT.delegatee.toLowerCase(),
                    )?.title
                    if (manager) {
                      return manager.charAt(0).toUpperCase() + manager.slice(1)
                    }
                    const isAutoVoter = autoVoters?.some(
                      av => av.address?.toLowerCase() === veNFT.delegatee.toLowerCase(),
                    )
                    return isAutoVoter ? t('Auto-voter') : t('Manual')
                  })() || t('Manual')
                : t('Not Delegated')}
            </Paragraph>
            {veNFT.delegatee && veNFT.delegatee.toLowerCase() !== account?.toLowerCase() && (
              <a
                href={`${getBlockExplorerUrl(chainId)}/address/${veNFT.delegatee}`}
                target='_blank'
                rel='noopener noreferrer'
                className='text-xs text-neutral-400 hover:text-neutral-500'
              >
                {`${veNFT.delegatee.slice(0, 6)}...${veNFT.delegatee.slice(-4)}`}
              </a>
            )}
          </div>
        ),
        action: veNFT.voting_amount.isZero() ? (
          <SecondaryButton
            disabled={isWithdrawPending}
            onClick={() => {
              withdrawLock({ veNFT })
            }}
          >
            {isWithdrawPending ? t('Withdrawing...') : t('Withdraw')}
          </SecondaryButton>
        ) : (
          <EmphasisButton
            className='w-full lg:w-fit'
            onClick={() => {
              setSelectedId(veNFT.id)
              setIsManageOpen(true)
            }}
          >
            {t('Manage')}
          </EmphasisButton>
        ),
      })),
    [sortedData, protocolToken, t, account, withdrawLock, isWithdrawPending, managers, chainId, autoVoters],
  )

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-2'>
        <h2>{t('Lock')}</h2>
        <p className='flex-1 text-neutral-400'>
          Lock {currentProject.token.symbol} into {currentProject.veNft.symbol} to earn and govern. Vote with{' '}
          {currentProject.veNft.symbol} to earn voting incentives and trading fees. {currentProject.veNft.symbol} can be
          transferred, merged and split. You can hold multiple positions.{' '}
          <button
            type='button'
            className='text-primary-600 hover:underline'
            onClick={() => goToDoc(currentProject.socials.docs)}
          >
            {t('Learn more')}
          </button>
        </p>
      </div>
      {account ? (
        <div className='flex flex-col'>
          <div className='mb-4 mt-10 flex items-center justify-between'>
            <TextHeading className='text-xl'>{t('Locked Positions')}</TextHeading>
            {veNFTs.length > 0 && (
              <PrimaryButton onClick={() => setIsCreateOpen(true)}>{t('Create Lock')}</PrimaryButton>
            )}
          </div>
          {isLoading ? (
            <div className='flex w-full flex-col items-center justify-center gap-4 px-6 py-[120px]'>
              <Spinner />
            </div>
          ) : veNFTs.length > 0 ? (
            <Table
              sortOptions={sortOptions}
              data={finalVeNFTs}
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
                <h2>No {currentProject?.veNft?.symbol} found</h2>
                <Paragraph className='mt-3 text-center'>{t('You have no voting power')}</Paragraph>
              </div>
              <PrimaryButton onClick={() => setIsCreateOpen(true)}>Get {currentProject?.veNft?.symbol}</PrimaryButton>
            </div>
          )}
        </div>
      ) : (
        <NotConnected />
      )}
      <CreateLockModal popup={isCreateOpen} setPopup={setIsCreateOpen} protocolToken={protocolToken} />
      <ManageModal veNFT={selected} popup={isManageOpen} setPopup={setIsManageOpen} protocolToken={protocolToken} />
    </div>
  )
}
