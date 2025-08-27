'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { zeroAddress } from 'viem'

import { Neutral } from '@/components/alert'
import { NeutralBadge } from '@/components/badges/Badge'
import Box from '@/components/box'
import { PrimaryButton, TextButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import IconGroup from '@/components/icongroup'
import CircleImage from '@/components/image/CircleImage'
import BalanceInput from '@/components/input/BalanceInput'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { useBribeAdd } from '@/hooks/useProtocols'
import useWallet from '@/hooks/useWallet'
import { warnToast } from '@/lib/notify'
import { cn, formatAmount, isInvalidAmount } from '@/lib/utils'
import PairModal from '@/modules/PairModal'
import TokenModal from '@/modules/TokenModal'
import { usePools } from '@/state/pools'
import { ArrowLeftIcon, ChevronDownIcon } from '@/svgs'

export default function IncentivePage() {
  const [pairOpen, setPairOpen] = useState(false)
  const [tokenOpen, setTokenOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const { push } = useRouter()
  const { account } = useWallet()
  const [pair, setPair] = useState(null)
  const [asset, setAsset] = useState(null)
  const { data: pools } = usePools()
  const poolsWithGauge = useMemo(() => pools.filter(pool => pool && pool.gauge.address !== zeroAddress), [pools])
  const { onBribeAdd, pending } = useBribeAdd()
  const { t } = useTranslation()
  const { currentProject } = useProject()

  const topPools = useMemo(
    () => pools.sort((a, b) => a.gauge.bribeUsd.minus(b.gauge.bribeUsd).times(-1).toNumber()).slice(0, 4),
    [pools],
  )

  const errorMsg = useMemo(() => {
    if (!pair) {
      return t('Select Pair')
    }
    if (!asset) {
      return t('Select Asset')
    }
    if (asset.address === 'ETH') {
      return t('ETH not available')
    }
    if (isInvalidAmount(amount)) {
      return t('Invalid Amount')
    }
    if (asset.balance.lt(amount)) {
      return t('Insufficient Balance')
    }
    return null
  }, [pair, asset, amount, t])

  return (
    <div className='flex flex-col gap-10'>
      <div className='flex flex-col gap-4'>
        <TextButton className='w-fit' LeadingIcon={ArrowLeftIcon} onClick={() => push('/protocols')}>
          {t('Back')}
        </TextButton>
        <h2>{t('Voting Incentive')}</h2>
      </div>
      <div className='flex flex-col gap-4'>
        <TextHeading className='text-xl'>{t('Top Incentives')}</TextHeading>
        <div className='grid grid-cols-1 gap-2 lg:grid-cols-4 lg:gap-8 '>
          {topPools.map(pool => (
            <Box className='flex items-center justify-between' key={`incentive-${pool.address}`}>
              <div className='flex items-center gap-3'>
                <IconGroup
                  className='-space-x-3'
                  classNames={{
                    image: 'outline-4 w-10 h-10',
                  }}
                  logo1={pool.token0.logoURI}
                  logo2={pool.token1.logoURI}
                />
                <div className='flex flex-col'>
                  <TextHeading>{pool.symbol}</TextHeading>
                  <Paragraph className='text-sm'>{pool.title}</Paragraph>
                </div>
              </div>
              <NeutralBadge isFixed>${formatAmount(pool.gauge.bribeUsd)}</NeutralBadge>
            </Box>
          ))}
        </div>
      </div>
      <div className='flex flex-col gap-4'>
        <TextHeading className='text-xl'>{t('Add Incentive')}</TextHeading>
        <div className='grid grid-cols-1 gap-8 lg:grid-cols-2'>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-2'>
              <TextHeading>{t('Pair')}</TextHeading>
              <div
                className='flex cursor-pointer items-center justify-between rounded-lg bg-neutral-700 px-4 py-3'
                onClick={() => setPairOpen(!pairOpen)}
              >
                {pair ? (
                  <div className='flex items-center gap-3'>
                    <IconGroup
                      className='-space-x-1'
                      classNames={{
                        image: 'outline-2 w-5 h-5',
                      }}
                      logo1={pair.token0.logoURI}
                      logo2={pair.token1.logoURI}
                    />
                    <div className='flex items-end gap-2'>
                      <TextHeading>{pair.symbol}</TextHeading>
                      <Paragraph className='text-sm'>{t(pair.title)}</Paragraph>
                    </div>
                  </div>
                ) : (
                  <p className='text-neutral-400'>{t('Select Pair')}</p>
                )}
                <ChevronDownIcon
                  className={cn(
                    'transfrom h-5 w-5 transition-all duration-150 ease-out',
                    pairOpen ? 'rotate-180' : 'rotate-0',
                  )}
                />
              </div>
            </div>
            <div className='flex flex-col gap-2'>
              <TextHeading>{t('Reward Asset')}</TextHeading>
              <div
                className='flex cursor-pointer items-center justify-between rounded-lg bg-neutral-700 px-4 py-3'
                onClick={() => setTokenOpen(!tokenOpen)}
              >
                {asset ? (
                  <div className='flex items-center gap-3'>
                    <CircleImage className='h-5 w-5' src={asset.logoURI} alt='' />
                    <TextHeading>{asset.symbol}</TextHeading>
                  </div>
                ) : (
                  <p className='text-neutral-400'>{t('Select Asset')}</p>
                )}
                <ChevronDownIcon
                  className={cn(
                    'transfrom h-5 w-5 transition-all duration-150 ease-out',
                    pairOpen ? 'rotate-180' : 'rotate-0',
                  )}
                />
              </div>
            </div>
            {asset && <BalanceInput title={t('Asset')} asset={asset} amount={amount} onAmountChange={setAmount} />}

            {account ? (
              <PrimaryButton
                disabled={pending}
                onClick={() => {
                  if (errorMsg) {
                    warnToast(errorMsg)
                    return
                  }
                  onBribeAdd(pair, asset, amount, () => {
                    setAmount('')
                    setPair(null)
                    setAsset(null)
                  })
                }}
              >
                {t('Confirm Voting Incentive')}
              </PrimaryButton>
            ) : (
              <ConnectButton />
            )}
          </div>
          <Neutral className='flex h-fit flex-col items-start justify-start gap-2'>
            <TextHeading className='text-xl'>{t('What is a Voting Incentive')}</TextHeading>
            <Paragraph>
              Voting incentives let protocols directly reward {currentProject.veNft.symbol} voters who direct emissions
              toward their pools.
              <br />
              <br />
              By adding incentives, you can:
              <br />
              • Attract more votes to your gauge
              <br />
              • Increase emissions and liquidity in your pool
              <br />
              • Boost trading activity and fee generation
              <br />
              <br />
              Incentives are distributed proportionally to {currentProject.veNft.symbol} voters who support your gauge,
              aligning liquidity providers and protocols in a win-win cycle.
            </Paragraph>
          </Neutral>
        </div>
      </div>
      <PairModal popup={pairOpen} setPopup={setPairOpen} setSelected={setPair} pools={poolsWithGauge} />
      <TokenModal popup={tokenOpen} setPopup={setTokenOpen} selectedAsset={asset} setSelectedAsset={setAsset} />
    </div>
  )
}
