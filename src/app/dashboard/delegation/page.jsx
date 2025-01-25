'use client'

import { useTranslations } from 'next-intl'
import React, { useEffect, useMemo, useState } from 'react'

import { Info } from '@/components/alert'
import { PrimaryButton, TertiaryButton } from '@/components/buttons/Button'
import VeTheDropdown from '@/components/dropdown/VeTheDropdown'
import NextImage from '@/components/image/NextImage'
import Table from '@/components/table'
import { Paragraph, TextSubHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { useDelegate } from '@/hooks/useVeThe'
import useWallet from '@/hooks/useWallet'
import { formatAmount, goToDoc } from '@/lib/utils'
import { useManagers } from '@/state/managers/hooks'
import useUserVeNFTs from '@/state/veNFT/hooks'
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
  const { onDelegate, pending } = useDelegate()
  const t = useTranslations()
  const isDelegatedToManager = useMemo(
    () => managers.find(man => man.address?.toLowerCase() === veNft?.delegatee?.toLowerCase()),
    [veNft, managers],
  )
  console.log({ managers })
  console.log({ veNft })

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
              {manager.votedCurrentEpoch ? 'Voted' : 'Vote Pending'}
            </Paragraph>
          </div>
        ),
        apr: (
          <div className='flex flex-col'>
            <Paragraph>{formatAmount(manager.voteApr)}%</Paragraph>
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
              disabled={pending}
              onClick={() => {
                onDelegate(veNft.id, account)
              }}
            >
              Undelegate
            </PrimaryButton>
          ) : (
            <PrimaryButton
              disabled={pending || isDelegatedToManager}
              onClick={() => {
                onDelegate(veNft.id, manager.address)
              }}
            >
              Delegate
            </PrimaryButton>
          ),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [managers, veNft, filteredVeTHEs],
  )
  console.log({ finalManagers })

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
              onClick={() => goToDoc('https://docs.thena.fi/thena/the-tokenomics/vethe')}
            >
              {t('Learn More')}
            </TertiaryButton>
          </Info>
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
