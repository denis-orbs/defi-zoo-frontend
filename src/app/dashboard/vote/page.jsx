'use client'

/**
 * @i18n
 * Epoch Ends in
 */

import BigNumber from 'bignumber.js'
import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { zeroAddress } from 'viem'
import { useAccount } from 'wagmi'

import AprDisplay from '@/components/apr'
import Box from '@/components/box'
import { EmphasisButton, PrimaryButton, TextButton } from '@/components/buttons/Button'
import Dropdown from '@/components/dropdown'
import IconGroup from '@/components/icongroup'
import Input from '@/components/input'
import SearchInput from '@/components/input/SearchInput'
import ProgressBar from '@/components/loadingBar'
import Table from '@/components/table'
import Toggle from '@/components/toggle'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading, TextSubHeading } from '@/components/typography'
import { useEpochTimer, useVoteEmissions } from '@/hooks/useGeneral'
import { warnToast } from '@/lib/notify'
import { cn, formatAmount } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { usePools } from '@/state/pools'
import {
  usePokeVotes,
  useResetVotes,
  useTotalVotingPower,
  useUserVotingAccountInfo,
  useVoteForGauges,
} from '@/state/veNFT/hooks'
import { InfoIcon, XIcon } from '@/svgs'

const HIDDEN_POOLS = [
  '0x5f28dccd24d1fcb6805e6d71ec15fa93cb0cf360', // SolvBTC/BTCB - DefiEdge
  '0x7ddb9392376359a36847b351db5c3562499fa373', // SolvBTC/BNB - DefiEdge
]

const INITIAL_SORT = {
  value: 'rewards',
  width: 'lg:w-[14%]',
  isDesc: true,
}

export default function VotePage() {
  const [searchText, setSearchText] = useState('')
  const { address: account } = useAccount()
  const [isVoted, setIsVoted] = useState(false)
  const [isStaked, setIsStaked] = useState(false)
  const [sort, setSort] = useState(INITIAL_SORT)
  const [currentPage, setCurrentPage] = useState(1)
  const [percent, setPercent] = useState({})
  const { data: pools } = usePools()
  const { data: protocolToken } = useProtocolToken()
  const { voteEmissions } = useVoteEmissions()
  const { data: votingAccountInformation } = useUserVotingAccountInfo()
  const { days, hours, mins, epoch } = useEpochTimer()
  const { data: epochTotalVotes = new BigNumber(0) } = useTotalVotingPower()
  const { mutateAsync: onVote, isPending: votePending } = useVoteForGauges()
  const { mutateAsync: onReset, isPending: resetPending } = useResetVotes()
  const { mutateAsync: onPoke, isPending: pokePending } = usePokeVotes()
  const { t } = useTranslation()

  const sortOptions = [
    {
      label: t('Pair'),
      value: 'pair',
      width: 'lg:w-[20%]',
      isDesc: true,
    },
    {
      label: t('APR'),
      value: 'apr',
      width: 'lg:w-[14%]',
      isDesc: true,
    },
    {
      label: t('Total Votes'),
      value: 'votes',
      width: 'lg:w-[14%]',
      isDesc: true,
    },
    {
      label: t('Rewards'),
      value: 'rewards',
      width: 'lg:w-[14%]',
      isDesc: true,
    },
    {
      label: t('Reward Estimate'),
      value: 'estimate',
      width: 'lg:w-[14%]',
      isDesc: true,
    },
    {
      label: t('My Vote'),
      value: 'your',
      width: 'lg:w-[14%]',
      isDesc: true,
    },
    {
      label: '',
      value: 'action',
      width: 'lg:w-[200px]',
      disabled: true,
    },
  ]

  const totalVotingPower = useMemo(() => {
    if (votingAccountInformation) {
      return votingAccountInformation.epochVotes
    }
    return new BigNumber(0)
  }, [votingAccountInformation])

  const userPools = useMemo(
    () =>
      pools
        .filter(pair => !HIDDEN_POOLS.includes(pair.address))
        .filter(pair => pair.gauge?.address !== zeroAddress && pair.gauge?.isAlive)
        .map(pair => {
          const perRewards = pair.gauge?.bribeUsd?.div(pair.gauge?.weight?.plus(1000))?.times(1000)
          let votes = {
            weight: new BigNumber(0),
            weightPercent: new BigNumber(0),
            rewards: new BigNumber(0),
            perRewards,
          }

          if (votingAccountInformation) {
            const found = votingAccountInformation.votes.find(
              vote => vote.address?.toLowerCase() === pair.address?.toLowerCase(),
            )
            const currentVotes = found ? found.weight : new BigNumber(0)

            const totalVotes = currentVotes

            if (!totalVotes.isZero()) {
              const rewards = perRewards?.times(totalVotes)?.div(1000) || new BigNumber(0)
              votes = {
                weight: totalVotes,
                weightPercent: totalVotes.div(votingAccountInformation.epochVotes).times(100),
                rewards,
                perRewards,
              }
            }
          }
          return {
            ...pair,
            votes,
          }
        }),
    [pools, votingAccountInformation],
  )

  const filteredPools = useMemo(() => {
    let result = [...userPools]
    result = userPools.filter(pool => (isStaked && !pool.account?.stakedUsd?.isZero()) || !isStaked)

    result = result.filter(pool => (isVoted && !pool.votes.weight.isZero()) || !isVoted)
    if (!searchText || searchText === '') {
      return result
    }

    return result.filter(item => {
      const searchTerms = searchText.toLowerCase().split(' ')
      const poolText = `${item.symbol} ${item.title}`.toLowerCase()
      return searchTerms.every(term => poolText.includes(term))
    })
  }, [userPools, searchText, isVoted, isStaked])

  const totalPercent = useMemo(
    () => Object.values(percent).reduce((sum, current) => sum + (!current || current === '' ? 0 : Number(current)), 0),
    [percent],
  )

  const sortedPools = useMemo(
    () =>
      filteredPools.sort((a, b) => {
        let res
        switch (sort.value) {
          case 'pair': {
            res = a.symbol.localeCompare(b.symbol) * (sort.isDesc ? -1 : 1)
            break
          }
          case 'apr': {
            const aApr = a.gauge?.voteApr || 0
            const bApr = b.gauge?.voteApr || 0
            res = new BigNumber(aApr)
              .minus(bApr)
              .times(sort.isDesc ? -1 : 1)
              .toNumber()
            break
          }
          case 'votes': {
            const aWeight = a.gauge?.weight || 0
            const bWeight = b.gauge?.weight || 0
            res = new BigNumber(aWeight)
              .minus(bWeight)
              .times(sort.isDesc ? -1 : 1)
              .toNumber()
            break
          }
          case 'rewards': {
            const aBribe = a.gauge?.bribeUsd || new BigNumber(0)
            const bBribe = b.gauge?.bribeUsd || new BigNumber(0)
            res = aBribe
              .minus(bBribe)
              .times(sort.isDesc ? -1 : 1)
              .toNumber()
            break
          }
          case 'estimate': {
            const aRewards = a.votes?.perRewards || new BigNumber(0)
            const bRewards = b.votes?.perRewards || new BigNumber(0)
            res = aRewards
              .minus(bRewards)
              .times(sort.isDesc ? -1 : 1)
              .toNumber()
            break
          }
          case 'your': {
            const aVotes = a.votes?.weight || new BigNumber(0)
            const bVotes = b.votes?.weight || new BigNumber(0)
            res = aVotes
              .minus(bVotes)
              .times(sort.isDesc ? -1 : 1)
              .toNumber()
            break
          }
          default:
            break
        }
        return res
      }),
    [filteredPools, sort],
  )

  const finalPools = useMemo(
    () =>
      sortedPools.map(pool => ({
        pair: (
          <div className='flex items-center gap-3'>
            <IconGroup
              className='-space-x-2'
              classNames={{
                image: 'outline-2 w-7 h-7',
              }}
              logo1={pool.token0?.logoURI}
              logo2={pool.token1?.logoURI}
            />
            <div className='flex flex-col'>
              <TextHeading>
                {pool.symbol
                  .replace('vAMM-', '')
                  .replace('sAMM-', '')
                  .replace(' (Wide)', '')
                  .replace(' (Narrow)', '')
                  .replace(' (Dynamic)', '')
                  .replace(' (YieldIQ)', '')
                  .replace(/ \([^)]*\)/g, '')}
              </TextHeading>
              <Paragraph className='text-sm'>
                {pool.title?.toLowerCase().startsWith('vamm')
                  ? 'Classic'
                  : pool.title?.toLowerCase().startsWith('samm')
                    ? 'Stable'
                    : pool.title}
              </Paragraph>
            </div>
          </div>
        ),
        apr: <AprDisplay apr={pool.gauge?.voteApr} />,
        votes: (
          <div className='flex flex-col'>
            <Paragraph>{formatAmount(pool.gauge?.weight)}</Paragraph>
            <TextSubHeading className='text-base leading-tight'>
              {formatAmount(Math.ceil(pool.gauge?.weightPercent || 0))}%
            </TextSubHeading>
          </div>
        ),
        rewards: (
          <div className='flex items-center gap-1'>
            <div className='flex flex-col items-start gap-1'>
              <div className='flex items-center gap-1'>
                <Paragraph>${formatAmount(pool.gauge?.bribeUsd)}</Paragraph>
                {pool.gauge?.bribeUsd?.gt(0) && (
                  <InfoIcon
                    className='h-4 w-4 stroke-neutral-400'
                    data-tooltip-id={`projected-${pool.gauge?.address}`}
                  />
                )}
                <CustomTooltip className='min-w-[136px]' id={`projected-${pool.gauge?.address}`}>
                  <div className='flex flex-col gap-1'>
                    {pool.gauge?.bribes?.bribe && (
                      <>
                        <TextHeading>{t('Voting Incentives')}</TextHeading>
                        <div className='flex flex-col'>
                          {pool.gauge?.bribes?.bribe.map((bribe, idx) => (
                            <Paragraph key={`bribe-${idx}`}>
                              {formatAmount(bribe?.amount)} {bribe?.symbol}
                            </Paragraph>
                          ))}
                        </div>
                      </>
                    )}
                    {pool.gauge?.bribes?.fee && (
                      <>
                        <TextHeading>{t('Projected Fees')}</TextHeading>
                        <div className='flex flex-col'>
                          {pool.gauge?.bribes?.fee.map((fee, idx) => (
                            <Paragraph key={`fee-${idx}`}>
                              {formatAmount(fee?.amount)} {fee?.symbol}
                            </Paragraph>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </CustomTooltip>
              </div>
              {pool.gauge.bribes?.bribe && pool.gauge.bribes.bribe.length > 0 && (
                <div className='flex items-center gap-1'>
                  {pool.gauge.bribes.bribe.map((bribe, idx) => (
                    <Image key={`reward-${idx}`} src={bribe?.logoURI} alt={bribe?.symbol} width={16} height={16} />
                  ))}
                </div>
              )}
            </div>
          </div>
        ),
        estimate: (
          <div className='flex flex-col'>
            <Paragraph>${formatAmount(pool.votes?.perRewards)}</Paragraph>
            <TextSubHeading className='text-base leading-tight'>{t('Per 1000 Votes')}</TextSubHeading>
          </div>
        ),
        your: (
          <div className='flex flex-col'>
            {/* This displays the actual current votes, not affected by typing in the input field */}
            <Paragraph>{formatAmount(pool.votes?.weight)}</Paragraph>
            <TextSubHeading className='text-base leading-tight'>
              {formatAmount(pool.votes?.weightPercent || 0, 2)}%
            </TextSubHeading>
          </div>
        ),
        action: (
          <Input
            className='w-full min-w-[170px]'
            min={0}
            step={0.01}
            val={percent[pool.address] || ''}
            onChange={e => {
              const inputValue = e.target.value.replace(/[^0-9.]/g, '')
              const val = isNaN(Number(percent[pool.address])) ? 0 : Number(percent[pool.address])
              const newVal = isNaN(Number(inputValue)) || Number(inputValue) < 0 ? 0 : Number(inputValue)
              const maxValue = 100 - totalPercent + val === 0 ? '' : 100 - totalPercent + val
              const final = newVal === 0 ? '' : Math.min(newVal, maxValue)
              setPercent({
                ...percent,
                [pool.address]: !inputValue ? '' : final,
              })
            }}
            placeholder={t('Enter vote')}
            TrailingButton={
              // eslint-disable-next-line react/jsx-wrap-multilines
              <EmphasisButton
                className='p-2'
                onClick={() => {
                  const val = isNaN(Number(percent[pool.address])) ? 0 : Number(percent[pool.address])
                  const maxValue = 100 - totalPercent + val
                  setPercent({
                    ...percent,
                    [pool.address]: maxValue === 0 ? '' : maxValue,
                  })
                }}
              >
                {t('Max')}
              </EmphasisButton>
            }
          />
        ),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(sortedPools), JSON.stringify(percent), t],
  )

  const isVotingPowerFullyUsed = useMemo(() => votingAccountInformation?.voted || false, [votingAccountInformation])

  const expectedRewards = useMemo(() => {
    const total = userPools.reduce((acc, cur) => acc.plus(cur.votes?.rewards || new BigNumber(0)), new BigNumber(0))

    return total
  }, [userPools])

  const avgApr = useMemo(() => {
    if (userPools && userPools.length > 0 && protocolToken) {
      const totalBribe = userPools.reduce(
        (sum, cur) => sum.plus(cur.gauge?.bribeUsd || new BigNumber(0)),
        new BigNumber(0),
      )
      const totalWeight = userPools.reduce(
        (sum, cur) => sum.plus(cur.gauge?.weight || new BigNumber(0)),
        new BigNumber(0),
      )
      const totalVoteUsd = totalWeight.times(protocolToken?.price || 0)
      return totalVoteUsd.isZero() ? 0 : totalBribe.times(52).div(totalVoteUsd).times(100)
    }
    return new BigNumber(0)
  }, [userPools, protocolToken])

  const errorMsg = useMemo(() => {
    if (votingAccountInformation?.epochVotes?.isZero()) {
      return 'No voting power'
    }
    if (totalPercent !== 100) {
      return 'Total votes must equal 100%'
    }
    return null
  }, [totalPercent, votingAccountInformation?.epochVotes])

  const totalEpochVotes = useMemo(
    () => pools.reduce((sum, pool) => sum.plus(pool.gauge?.weight || 0), new BigNumber(0)),
    [pools],
  )

  const votesCastedPercentage = useMemo(() => {
    if (epochTotalVotes.isZero()) return 0
    return totalEpochVotes.div(epochTotalVotes).times(100).toNumber()
  }, [totalEpochVotes, epochTotalVotes])

  const votedGauges = useMemo(
    () =>
      Object.entries(percent)
        .filter(([_, votes]) => !isNaN(Number(votes)) && Number(votes) > 0)
        .map(([address, votes]) => ({
          ...pools.find(pool => pool.address === address),
          votes,
        })),
    [pools, percent],
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [isVoted, searchText])

  return (
    <div className='flex flex-col gap-4'>
      <h2>{t('Vote')}</h2>
      <div className='flex flex-col gap-10'>
        <div className='flex flex-col items-center gap-2 lg:flex-row lg:gap-4'>
          <Box className='flex w-full flex-col gap-2'>
            <div className='flex items-center gap-1'>
              <TextHeading className='text-xl'>{account ? `$${formatAmount(expectedRewards)}` : '-'} </TextHeading>
            </div>
            <Paragraph className='text-xs'>{t('Expected Rewards')}</Paragraph>
          </Box>
          <Box className='flex w-full flex-col gap-2'>
            <div className='flex items-center gap-1'>
              <TextHeading className='text-xl'>{formatAmount(totalVotingPower)}</TextHeading>
            </div>
            <Paragraph className='text-xs'>{t('Voting Power')}</Paragraph>
          </Box>
          <Box className='flex w-full flex-col gap-2'>
            <div className='flex items-center gap-1'>
              <TextHeading className='text-xl'>
                {votingAccountInformation ? formatAmount(votingAccountInformation.nextEpochVotes) : '-'}
              </TextHeading>
            </div>
            <Paragraph className='text-xs'>{t('Next Week Voting Power')}</Paragraph>
          </Box>
          <Box className='flex w-full flex-col gap-2'>
            <div className='flex items-center gap-1'>
              <TextHeading className='text-xl'>${formatAmount(voteEmissions)}</TextHeading>
            </div>
            <Paragraph className='text-xs'>{t('Emissions / % of Vote')}</Paragraph>
          </Box>
          <Box className='flex w-full flex-col gap-2'>
            <div className='flex items-center gap-1'>
              <TextHeading className='text-xl'>{formatAmount(avgApr)}%</TextHeading>
            </div>
            <Paragraph className='text-xs'>{t('Average Voting APR')}</Paragraph>
          </Box>
          <Box className='flex w-full flex-col gap-2'>
            <TextHeading className='text-xl'>
              {isNaN(epoch) ? 'First epoch' : `${days}d ${hours}h ${mins}m`}
            </TextHeading>
            <Paragraph className='text-xs'>{isNaN(epoch) ? 'Coming Soon...' : t('Epoch Ends in', { epoch })}</Paragraph>
          </Box>
        </div>

        {/* Pulsing Glow Progress Bar */}
        <ProgressBar
          progress={votesCastedPercentage}
          glow
          label={`${formatAmount(votesCastedPercentage)}% ${t('Votes Casted')}`}
        />

        <div className='flex flex-col gap-4'>
          <div className='flex flex-col items-center justify-between gap-4 lg:flex-row'>
            <div className='flex w-full items-center justify-between lg:w-fit'>
              <TextHeading className='text-xl'>{t('Votes')}</TextHeading>
              <Toggle
                className='lg:hidden'
                checked={isStaked}
                onChange={() => setIsStaked(!isStaked)}
                toggleId='staked'
                label={t('Staked Only')}
              />
              <Toggle
                className='lg:hidden'
                checked={isVoted}
                onChange={() => setIsVoted(!isVoted)}
                toggleId='voted'
                label={t('Voted Only')}
              />
            </div>
            <div className='flex w-full flex-col-reverse gap-4 lg:w-auto lg:flex-row lg:gap-2'>
              <div className='flex items-center justify-between gap-2 lg:hidden'>
                <Paragraph>Sort By</Paragraph>
                <Dropdown
                  data={sortOptions.slice(0, sortOptions.length - 1)}
                  selected={sort ? `${sort.label}` : ''}
                  setSelected={ele => setSort(ele)}
                />
              </div>
              <Toggle
                className='hidden lg:flex'
                checked={isStaked}
                onChange={() => setIsStaked(!isStaked)}
                toggleId='staked'
                label={t('Staked Only')}
              />
              <Toggle
                className='hidden lg:flex'
                checked={isVoted}
                onChange={() => setIsVoted(!isVoted)}
                toggleId='active'
                label={t('Voted Only')}
              />
              <SearchInput
                className='w-full lg:w-auto'
                val={searchText}
                setVal={setSearchText}
                placeholder={t('Search pools')}
              />
            </div>
          </div>
          {votedGauges.length > 0 && (
            <>
              <div className='mb-4 mt-1.5 flex w-full space-x-4 overflow-auto  pb-2 lg:-mt-2.5 lg:mb-0 lg:space-x-8 lg:pb-0'>
                {votedGauges.map((pool, idx) => (
                  <div
                    key={idx}
                    className='flex max-w-[350px] flex-shrink-0 items-center rounded-md bg-neutral-900 p-1 pl-2 lg:my-4'
                  >
                    <div className='flex w-3/4 items-center rounded-bl-md rounded-tl-md border-r border-primary-900'>
                      <XIcon
                        className='h-8 w-8 stroke-neutral-400'
                        onClick={() => {
                          setPercent({
                            ...percent,
                            [pool.address]: '',
                          })
                        }}
                      />
                      <div className='ml-1.5 flex w-full items-center space-x-2 py-1.5'>
                        <div className='flex items-center'>
                          <IconGroup
                            className='-space-x-2'
                            classNames={{
                              image: 'outline-2 w-7 h-7',
                            }}
                            logo1={pool.token0?.logoURI}
                            logo2={pool.token1?.logoURI}
                          />
                        </div>
                        <div className=' text-white'>
                          <p className='f-f-fg text-[14px] font-semibold leading-5 lg:text-base'>
                            {pool.symbol.split(' ')[0]}
                          </p>
                          <p className='text-[9px] leading-none tracking-[0.66px]'>{pool.title}</p>
                        </div>
                      </div>
                    </div>
                    <div className='relative w-1/5 lg:w-[20%]'>
                      <input
                        onChange={e => {
                          const val = isNaN(Number(percent[pool.address])) ? 0 : Number(percent[pool.address])
                          const newVal =
                            isNaN(Number(e.target.value)) || Number(e.target.value) < 0
                              ? 0
                              : Math.floor(Number(e.target.value))
                          const maxValue = 100 - totalPercent + val === 0 ? '' : 100 - totalPercent + val
                          const final = newVal === 0 ? '' : totalPercent - val + newVal > 100 ? maxValue : newVal
                          setPercent({
                            ...percent,
                            [pool.address]: !e.target.value ? '' : final,
                          })
                        }}
                        type='number'
                        className='w-full border-none bg-transparent py-3 pl-3 text-lg font-medium text-white lg:text-xl'
                        value={pool.votes}
                      />
                      <span className='absolute right-0 z-10 -mr-1.5 mt-3 text-lg font-medium text-white lg:mr-1.5 lg:text-xl'>
                        %
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          <Table
            sortOptions={sortOptions}
            data={finalPools}
            sort={sort}
            setSort={setSort}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        </div>
        {account && (
          <div className='fixed bottom-0 left-0 right-0 z-30 mx-auto w-full items-center bg-neutral-700 px-5 py-3 lg:bottom-8 lg:flex lg:w-fit lg:rounded-lg'>
            <div className='flex items-center justify-center'>
              <TextHeading>{t('Voting Power Used')}:&nbsp;</TextHeading>
              <span className={cn('font-medium', isVotingPowerFullyUsed ? 'text-success-600' : 'text-error-600')}>
                {isVotingPowerFullyUsed ? t('Yes') : t('No')}
              </span>
            </div>
            <div className='ml-0 mt-3 flex flex-col gap-2 lg:ml-2 lg:mt-0 lg:flex-row'>
              <PrimaryButton
                className='whitespace-nowrap px-2.5 py-2'
                disabled={votePending || totalPercent !== 100}
                isLoading={votePending}
                onClick={() => {
                  if (errorMsg) {
                    warnToast(errorMsg)
                    return
                  }
                  const tokens = []
                  const weights = []
                  for (const [token, weight] of Object.entries(percent)) {
                    if (!isNaN(Number(weight)) && Number(weight) > 0) {
                      tokens.push(token)
                      weights.push(Math.round(Number(weight) * 100))
                    }
                  }
                  onVote({ tokens, weights, totalVotingPower })
                }}
              >
                {votePending ? t('Casting Votes...') : t('Cast Votes')}
              </PrimaryButton>
              <TextButton
                className='w-full px-2.5 py-2'
                onClick={async () => {
                  await onReset()
                  setPercent({}) // Clear all input values
                }}
                disabled={resetPending}
              >
                {t('Reset')}
              </TextButton>
              <TextButton className='w-full px-2.5 py-2' onClick={() => onPoke()} disabled={pokePending}>
                {t('Revote')}
              </TextButton>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
