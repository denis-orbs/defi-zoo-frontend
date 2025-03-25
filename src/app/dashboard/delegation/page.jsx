'use client'

import BigNumber from 'bignumber.js'
import { useTranslations } from 'next-intl'
import { useEffect, useMemo, useState } from 'react'

import { Info } from '@/components/alert'
import AprDisplay from '@/components/apr'
import { PrimaryButton, TertiaryButton } from '@/components/buttons/Button'
import VeTheDropdown from '@/components/dropdown/VeTheDropdown'
import IconGroup from '@/components/icongroup'
import NextImage from '@/components/image/NextImage'
import InfoBox from '@/components/infobox'
import Selection from '@/components/selection'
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
import { InfoCircleWhite } from '@/svgs'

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
  const [veNftId, setVeNftId] = useState(null)
  const { account, chainId } = useWallet()
  const [managerSort, setManagerSort] = useState(managerSortOptions[4])
  const [autoVoterSort, setAutoVoterSort] = useState(autoVoterSortOptions[4])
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
  const t = useTranslations()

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
        title: 'Average Voting APR',
        data: `${formatAmount(avgApr)}%`,
      },
      {
        title: `Epoch ${epoch} Ends In`,
        data: `${days}d ${hours}h ${mins}m`,
      },
    ],
    [t, currentProject?.veNft?.name, veNft, voteEmissions, avgApr, epoch, days, hours, mins],
  )

  const finalManagers = useMemo(
    () =>
      managers?.map(manager => {
        const logo = manager?.logo || 'default.png'
        const analyticsId = manager?.analyticsId || ''
        const votedCurrentEpoch = manager?.votedCurrentEpoch || false
        const voteApr = manager?.voteApr || 0
        const allBribeUsd = manager?.allBribeUsd || 0
        const epochVotes = manager?.epochVotes || 0

        return {
          alm: (
            <div className='flex items-center justify-start'>
              <NextImage className='max-h-6' src={`/images/delegation/${logo}`} alt='manager logo' />
            </div>
          ),
          voted: (
            <div className='flex flex-col'>
              <Paragraph className={manager?.voted ? 'text-success-500' : 'text-error-500'}>
                {votedCurrentEpoch ? t('Voted') : t('Vote Pending')}
              </Paragraph>
            </div>
          ),
          apr: (
            <div className='flex flex-col'>
              <AprDisplay apr={`${formatAmount(votedCurrentEpoch ? voteApr : 0, true)}%`} />
              <a
                className={` ${!currentProject?.socials?.analyticsUrl && 'hidden'} hover:text-themeOrangeLight text-xs text-white hover:underline`}
                href={`${currentProject?.socials?.analyticsUrl || ''}${analyticsId}`}
                target='_blank'
                rel='noreferrer'
              >
                <TextSubHeading className='underline'>More Info</TextSubHeading>
              </a>
            </div>
          ),
          rewards: (
            <div className='flex flex-col'>
              <Paragraph>${votedCurrentEpoch ? formatAmount(allBribeUsd) : 0}</Paragraph>
            </div>
          ),
          activeVotes: <Paragraph>{formatAmount(epochVotes)}</Paragraph>,
          totalVotes: <Paragraph>{formatAmount(manager?.votingPower || 0)}</Paragraph>,
          action: ['defiedge', 'clipfinance'].includes(manager?.title) ? (
            <PrimaryButton disabled>Delegate</PrimaryButton>
          ) : veNft && veNft.delegatee?.toLowerCase() === manager?.address?.toLowerCase() ? (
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
                onDelegate({ id: veNft.id, to: manager?.address })
              }}
            >
              Delegate
            </PrimaryButton>
          ),
          manager,
        }
      }) ?? [],
    [managers, veNft, account, delegationPending, currentProject?.socials?.analyticsUrl, onDelegate, t],
  )

  const finalAutoVoters = useMemo(
    () =>
      autoVoters?.map(autoVoter => {
        const title = autoVoter?.title || ''
        const voteApr = autoVoter?.voteApr || 0
        const bribeUsd = autoVoter?.pool?.gauge?.bribeUsd || 0
        const votingPower = autoVoter?.votingPower || 0
        const nextEpochVotes = autoVoter?.nextEpochVotes || 0

        return {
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
                <Paragraph className='text-xl font-semibold'>{title.split(' ')[0] || ''}</Paragraph>
                <Paragraph className='text-sm text-neutral-400'>{t('Single Voter')}</Paragraph>
              </div>
            </div>
          ),
          apr: <AprDisplay apr={`${formatAmount(voteApr)}%`} />,
          rewards: <Paragraph>${formatAmount(bribeUsd)}</Paragraph>,
          activeVotes: <Paragraph>{formatAmount(votingPower)}</Paragraph>,
          totalVotes: <Paragraph>{formatAmount(nextEpochVotes)}</Paragraph>,
          action:
            veNft && veNft.delegatee?.toLowerCase() === autoVoter?.address?.toLowerCase() ? (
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
                  onDelegate({ id: veNft.id, to: autoVoter?.address })
                }}
              >
                Delegate
              </PrimaryButton>
            ),
          autoVoter,
        }
      }) ?? [],
    [autoVoters, veNft, account, delegationPending, onDelegate, t],
  )

  const viewSelections = useMemo(
    () => [
      {
        label: 'Managers',
        active: view === 'managers',
        onClickHandler: () => setView('managers'),
      },
      {
        label: 'Auto-voters',
        active: view === 'autovoters',
        onClickHandler: () => setView('autovoters'),
      },
    ],
    [view],
  )

  return (
    <div className='flex flex-col gap-4'>
      <h2>{t('Delegate')}</h2>
      <div className='flex flex-col space-y-4'>
        <Info className='justify-between border-transparent bg-transparent lg:p-6'>
          <div className='flex w-full flex-col items-start gap-4 lg:flex-row lg:items-center'>
            <InfoCircleWhite className='hidden h-4 w-4 min-w-4 lg:block lg:h-8 lg:w-8 lg:min-w-8' />
            <p className='flex-1 text-xs md:text-base'>
              {t('Delegation description', { symbol: currentProject?.veNft?.symbol || 'veNFT' })}
            </p>
            <TertiaryButton
              className='mt-2 w-full min-w-fit text-xs md:text-base lg:mt-0 lg:w-auto'
              onClick={() => goToDoc(currentProject?.socials?.docs)}
            >
              {t('Learn More')}
            </TertiaryButton>
          </div>
        </Info>
        <div className='flex flex-col-reverse items-center gap-y-3 lg:mt-4 lg:flex-row lg:justify-between lg:gap-2'>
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
            {finalAutoVoters.length > 0 && (
              <div className='hidden lg:flex lg:items-center'>
                <Selection className='h-[52px] w-[280px]' data={viewSelections} isFull isTall />
              </div>
            )}
          </div>
          <InfoBox arr={totalInfo} className='w-full lg:mt-4 lg:w-[85%] xl:w-[90%]' />
        </div>

        {finalAutoVoters.length > 0 && (
          <div className='flex w-full items-center lg:hidden'>
            <Selection className='h-[52px] w-full' data={viewSelections} isFull isTall />
          </div>
        )}

        {view === 'managers' ? (
          <>
            {/* Desktop view */}
            <div className='hidden lg:block'>
              <Table
                sortOptions={managerSortOptions}
                data={finalManagers}
                tableBasic
                sort={managerSort}
                setSort={setManagerSort}
                currentPage={managerCurrentPage}
                setCurrentPage={setManagerCurrentPage}
              />
            </div>

            {/* Mobile view */}
            <div className='block lg:hidden'>
              {finalManagers.slice((managerCurrentPage - 1) * 10, managerCurrentPage * 10).map((manager, idx) => (
                <div key={`mobile-manager-${idx}`} className='mb-4 rounded-lg bg-neutral-800 p-4'>
                  {/* Logo centered at top */}
                  <div className='mb-4 flex flex-col items-center justify-center'>
                    <NextImage
                      className='mb-1 max-h-8'
                      src={`/images/delegation/${manager?.manager?.logo || 'default.png'}`}
                      alt='manager logo'
                    />
                    {currentProject?.socials?.analyticsUrl && manager?.manager?.analyticsId && (
                      <a
                        className='hover:text-themeOrangeLight text-center text-xs text-white hover:underline'
                        href={currentProject.socials.analyticsUrl + manager.manager.analyticsId}
                        target='_blank'
                        rel='noreferrer'
                      >
                        <TextSubHeading className='underline'>More Info</TextSubHeading>
                      </a>
                    )}
                  </div>

                  {/* 2-column grid for stats */}
                  <div className='mb-4 grid grid-cols-2 gap-4'>
                    <div>
                      <p className='mb-1 text-sm text-neutral-400'>APR</p>
                      <AprDisplay
                        apr={`${formatAmount(manager?.manager?.votedCurrentEpoch ? manager?.manager?.voteApr : 0, true)}%`}
                      />
                    </div>
                    <div>
                      <p className='mb-1 text-sm text-neutral-400'>Rewards</p>
                      <Paragraph>
                        ${manager?.manager?.votedCurrentEpoch ? formatAmount(manager?.manager?.allBribeUsd || 0) : 0}
                      </Paragraph>
                    </div>
                    <div>
                      <p className='mb-1 text-sm text-neutral-400'>Vote Status</p>
                      <Paragraph className={manager?.manager?.voted ? 'text-success-500' : 'text-error-500'}>
                        {manager?.manager?.votedCurrentEpoch ? t('Voted') : t('Vote Pending')}
                      </Paragraph>
                    </div>
                    <div>
                      <p className='mb-1 text-sm text-neutral-400'>Active Votes</p>
                      <Paragraph>{formatAmount(manager?.manager?.epochVotes || 0)}</Paragraph>
                    </div>
                  </div>

                  {/* Full-width action button */}
                  <div>
                    {['defiedge', 'clipfinance'].includes(manager?.manager?.title) ? (
                      <PrimaryButton disabled className='w-full'>
                        Delegate
                      </PrimaryButton>
                    ) : veNft && veNft.delegatee?.toLowerCase() === manager?.manager?.address?.toLowerCase() ? (
                      <PrimaryButton
                        className='w-full bg-error-400 hover:bg-error-400'
                        disabled={delegationPending}
                        onClick={() => {
                          onDelegate({ id: veNft.id, to: account })
                        }}
                      >
                        Undelegate
                      </PrimaryButton>
                    ) : (
                      <PrimaryButton
                        className='w-full'
                        disabled={delegationPending || !veNft}
                        onClick={() => {
                          onDelegate({ id: veNft.id, to: manager?.manager?.address })
                        }}
                      >
                        Delegate
                      </PrimaryButton>
                    )}
                  </div>
                </div>
              ))}

              {/* Mobile pagination */}
              <div className='mt-4 flex justify-center'>
                <ul className='flex items-center gap-2'>
                  <li
                    role='presentation'
                    className='flex h-8 w-8 cursor-pointer items-center justify-center rounded stroke-neutral-300 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:stroke-neutral-200 hover:text-neutral-200'
                    onClick={() => {
                      if (managerCurrentPage !== 1) {
                        setManagerCurrentPage(Math.max(managerCurrentPage - 1, 1))
                      }
                    }}
                  >
                    ❮
                  </li>
                  <li className='text-sm text-neutral-400'>
                    Page {managerCurrentPage} of {Math.ceil((finalManagers.length || 1) / 10)}
                  </li>
                  <li
                    role='presentation'
                    className='flex h-8 w-8 cursor-pointer items-center justify-center rounded stroke-neutral-300 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:stroke-neutral-200 hover:text-neutral-200'
                    onClick={() => {
                      const pageCount = Math.ceil((finalManagers.length || 1) / 10)
                      if (managerCurrentPage !== pageCount) {
                        setManagerCurrentPage(Math.min(managerCurrentPage + 1, pageCount))
                      }
                    }}
                  >
                    ❯
                  </li>
                </ul>
              </div>
            </div>
          </>
        ) : (
          finalAutoVoters.length > 0 && (
            <>
              {/* Desktop view */}
              <div className='hidden lg:block'>
                <Table
                  sortOptions={autoVoterSortOptions}
                  data={finalAutoVoters}
                  tableBasic
                  sort={autoVoterSort}
                  setSort={setAutoVoterSort}
                  currentPage={autoVoterCurrentPage}
                  setCurrentPage={setAutoVoterCurrentPage}
                />
              </div>

              {/* Mobile view */}
              <div className='block lg:hidden'>
                {finalAutoVoters.slice((autoVoterCurrentPage - 1) * 10, autoVoterCurrentPage * 10).map((voter, idx) => (
                  <div key={`mobile-voter-${idx}`} className='mb-4 rounded-lg bg-neutral-800 p-4'>
                    {/* Logo and pool info centered at top */}
                    <div className='mb-4 flex flex-col items-center justify-center'>
                      <IconGroup
                        className='mb-2 -space-x-1'
                        classNames={{
                          image: 'outline-2 w-8 h-8',
                        }}
                        logo1={voter?.autoVoter?.pool?.token0?.logoURI}
                        logo2={voter?.autoVoter?.pool?.token1?.logoURI}
                      />
                      <div className='flex flex-col items-center'>
                        <Paragraph className='text-center text-xl font-semibold'>
                          {voter?.autoVoter?.title?.split(' ')[0] || ''}
                        </Paragraph>
                        <Paragraph className='text-center text-sm text-neutral-400'>{t('Single Voter')}</Paragraph>
                      </div>
                    </div>

                    {/* 2-column grid for stats */}
                    <div className='mb-4 grid grid-cols-2 gap-4'>
                      <div>
                        <p className='mb-1 text-sm text-neutral-400'>APR</p>
                        <AprDisplay apr={`${formatAmount(voter?.autoVoter?.voteApr ?? 0)}%`} />
                      </div>
                      <div>
                        <p className='mb-1 text-sm text-neutral-400'>Rewards</p>
                        <Paragraph>${formatAmount(voter?.autoVoter?.pool?.gauge?.bribeUsd ?? 0)}</Paragraph>
                      </div>
                      <div>
                        <p className='mb-1 text-sm text-neutral-400'>Vote Status</p>
                        <Paragraph className='text-sm'>{t('Single Voter')}</Paragraph>
                      </div>
                      <div>
                        <p className='mb-1 text-sm text-neutral-400'>Active Votes</p>
                        <Paragraph>{formatAmount(voter?.autoVoter?.votingPower ?? 0)}</Paragraph>
                      </div>
                    </div>

                    {/* Full-width action button */}
                    <div>
                      {veNft && veNft.delegatee?.toLowerCase() === voter?.autoVoter?.address?.toLowerCase() ? (
                        <PrimaryButton
                          className='w-full bg-error-400 hover:bg-error-400'
                          disabled={delegationPending}
                          onClick={() => {
                            onDelegate({ id: veNft.id, to: account })
                          }}
                        >
                          Undelegate
                        </PrimaryButton>
                      ) : (
                        <PrimaryButton
                          className='w-full'
                          disabled={delegationPending || !veNft}
                          onClick={() => {
                            onDelegate({ id: veNft.id, to: voter?.autoVoter?.address })
                          }}
                        >
                          Delegate
                        </PrimaryButton>
                      )}
                    </div>
                  </div>
                ))}

                {/* Mobile pagination */}
                <div className='mt-4 flex justify-center'>
                  <ul className='flex items-center gap-2'>
                    <li
                      role='presentation'
                      className='flex h-8 w-8 cursor-pointer items-center justify-center rounded stroke-neutral-300 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:stroke-neutral-200 hover:text-neutral-200'
                      onClick={() => {
                        if (autoVoterCurrentPage !== 1) {
                          setAutoVoterCurrentPage(Math.max(autoVoterCurrentPage - 1, 1))
                        }
                      }}
                    >
                      ❮
                    </li>
                    <li className='text-sm text-neutral-400'>
                      Page {autoVoterCurrentPage} of {Math.ceil((finalAutoVoters.length || 1) / 10)}
                    </li>
                    <li
                      role='presentation'
                      className='flex h-8 w-8 cursor-pointer items-center justify-center rounded stroke-neutral-300 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:stroke-neutral-200 hover:text-neutral-200'
                      onClick={() => {
                        const pageCount = Math.ceil((finalAutoVoters.length || 1) / 10)
                        if (autoVoterCurrentPage !== pageCount) {
                          setAutoVoterCurrentPage(Math.min(autoVoterCurrentPage + 1, pageCount))
                        }
                      }}
                    >
                      ❯
                    </li>
                  </ul>
                </div>
              </div>
            </>
          )
        )}
      </div>
    </div>
  )
}
