/* global gtag */

import { linea } from 'viem/chains'

import { PROTOCOL_TOKEN } from '@/config'
import {
  AirdropParams,
  ClaimOptionTokenParams,
  CollectIntegralFeesParams,
  IdoParams,
  LiquidityParams,
  LockParams,
  OptionParams,
  PerpsParams,
  RewardsParams,
  SwapParams,
  TrackErrorParams,
  VoteParams,
  WalletConnectionParams,
} from '@/lib/tracking/types'

import { fromWei } from '../utils'

// NOTE: Using pre-existing analytics metrics and dimensions to map into our data
const analyticsMapper = {
  amountUSD: 'value',
  fromCurrency: 'currency',
  fromAmount: 'price',
  toAmount: 'quantity',
  toCurrency: 'item_id',
  contractAddress: 'item_list_name',
  walletAddress: 'userAppWalletId',
  delegatee: 'item_list_id',
  veNFTid: 'level',
}

const trackError = ({ walletAddress, eventName, eventType }: TrackErrorParams) => {
  try {
    const data = {
      eventName,
      eventType,
      walletAddress,
    }
    console.log({ eventName, data })
    gtag('event', 'error', data)
  } catch (error) {
    console.error('GA tracking failed:', error)
  }
}

function trackGoogle(eventType, eventName, params) {
  try {
    const mappedParams = {}
    Object.keys(params).forEach(key => {
      const mappedKey = analyticsMapper[key] || key
      if (params[key]) mappedParams[mappedKey] = params[key]
    })
    const data = {
      eventType,
      ...params,
      ...mappedParams,
    }
    console.log({ eventName, data })
    gtag('event', eventName, data)
  } catch (error) {
    console.error('GA tracking failed:', error)
  }
}

const trackEvent = (eventType, eventName, params) => {
  // window.safary.track({
  //   eventType,
  //   eventName,
  //   parameters: params,
  // })

  /* TODO: Uncomment when finishing tracking testing
  if (isProduction && !isDefiZoo) trackGoogle(eventType, eventName, params)
  */
  trackGoogle(eventType, eventName, params)
}

export const trackSwap = ({ receipt, trade, toAssetPrice, router, chainId, userAddress, contract }: SwapParams) => {
  const eventType = 'swap'
  try {
    const walletAddress = receipt.from.substring(2) ?? userAddress.substring(2)
    const fromAmount = fromWei(trade.inputAmount.numerator.toString(), trade.inputAmount.currency.decimals).toNumber()
    const fromAddress = trade.inputAmount.currency.address ?? trade.inputAmount.currency.wrapped.address
    const fromCurrency = trade.inputAmount.currency.symbol
    const toAmount = fromWei(trade.outputAmount.numerator.toString(), trade.outputAmount.currency.decimals).toNumber()
    const toAddress = trade.outputAmount.currency.address ?? trade.outputAmount.currency.wrapped.address
    const toCurrency = trade.outputAmount.currency.symbol
    const contractAddress = receipt.to.substring(2) ?? contract.substring(2)
    const amountUSD = Number(toAmount) * toAssetPrice
    // Check if the swap is to buy/sell project's token
    const projectTokenAddress = PROTOCOL_TOKEN[chainId].address
    let special
    let specialLynex

    if (projectTokenAddress) {
      const tokenDetectionResult =
        projectTokenAddress.toLowerCase() === fromAddress.toLowerCase()
          ? 'token-sell'
          : projectTokenAddress.toLowerCase() === toAddress.toLowerCase()
            ? 'token-buy'
            : null

      if (chainId === linea.id) {
        special = null
        specialLynex = tokenDetectionResult
      } else {
        special = tokenDetectionResult
      }
    }

    const parameters =
      chainId === linea.id
        ? {
            walletAddress,
            fromAmount,
            fromCurrency,
            contractAddress,
            toAmount,
            toCurrency,
            amountUSD,
            router,
            special,
            specialLynex,
            chainId,
          }
        : {
            walletAddress,
            fromAmount,
            fromCurrency,
            contractAddress,
            toAmount,
            toCurrency,
            amountUSD,
            router,
            special,
            chainId,
          }
    trackEvent(eventType, 'swap', parameters)
  } catch (error) {
    trackError({ walletAddress: userAddress.substring(2), eventName: 'swap', eventType })
    console.error('Failed to track swap:', error)
  }
}

export const trackRewards = ({
  walletAddress,
  amountUSD,
  optionAmount,
  pool,
  rebase,
  feesAndBribes,
  harvest,
  harvestAll,
}: RewardsParams) => {
  const eventType = 'claim'
  const eventName = harvestAll
    ? 'harvest-all'
    : harvest
      ? 'harvest-pool'
      : rebase
        ? 'claim-rebase'
        : feesAndBribes
          ? 'claim-fees-and-bribes'
          : 'claim-all-rewards'
  try {
    const parameters = { walletAddress: walletAddress.substring(2), amountUSD, optionAmount, pool: pool?.substring(2) }
    trackEvent(eventType, eventName, parameters)
  } catch (error) {
    trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
    console.error('Failed to track reward claim:', error)
  }
}

export const trackLiquidity = ({
  walletAddress,
  amount,
  amount0,
  amount1,
  currency,
  contractAddress,
  amountUSD,
  alm,
  pool,
  strategy,
  add,
  remove,
  unstake,
  preMining,
}: LiquidityParams) => {
  const eventType = 'deposit'
  const eventName = remove
    ? 'remove-liquidity'
    : unstake
      ? 'unstake-liquidity'
      : add
        ? 'add-liquidity'
        : 'stake-liquidity'
  try {
    let parameters: any
    if (add) {
      parameters = {
        walletAddress: walletAddress.substring(2),
        amount,
        amount0,
        amount1,
        currency,
        pool,
        contractAddress: contractAddress.substring(2),
        amountUSD,
        alm,
        strategy,
        preMining,
      }
    } else {
      parameters = {
        walletAddress: walletAddress.substring(2),
        amount,
        currency,
        pool,
        contractAddress: contractAddress.substring(2),
        amountUSD,
        alm,
        strategy,
        preMining,
      }
    }
    trackEvent(eventType, eventName, parameters)
  } catch (error) {
    trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
    console.error('Failed to track liquidity:', error)
  }
}

export const trackLocks = ({
  walletAddress,
  amount = null,
  veNFTid = null,
  delegatee = null,
  delegateToManager = false,
  unlockDate = null,
  maxLocked = null,
  delegate = false,
}: LockParams) => {
  if (delegate) {
    const eventType = 'delegate'
    const eventName = 'delegate-veNFT'
    try {
      const parameters = {
        walletAddress: walletAddress.substring(2),
        veNFTid,
        delegatee: delegateToManager ? delegatee : delegatee.substring(2),
      }
      trackEvent(eventType, eventName, parameters)
    } catch (error) {
      trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
      console.error('Failed to track lock/delegate:', error)
    }
  } else {
    const eventType = 'lock'
    const eventName = 'lock-token'
    try {
      const parameters = {
        walletAddress: walletAddress.substring(2),
        amount,
        veNFTid,
        unlockDate,
        maxLocked,
      }
      trackEvent(eventType, eventName, parameters)
    } catch (error) {
      trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
      console.error('Failed to track lock/delegate:', error)
    }
  }
}

export const trackOptions = ({
  walletAddress,
  fromAmount,
  toAmount,
  amountUSD,
  optionToProjectToken = false,
  optionToVeNFT = false,
  veNFTid = null,
}: OptionParams) => {
  const eventType = 'swap'
  const eventName = optionToProjectToken
    ? 'option-to-token'
    : optionToVeNFT
      ? 'option-to-veNFT'
      : 'bribeOption-to-veNFT'
  try {
    const parameters = {
      walletAddress: walletAddress.substring(2),
      fromAmount,
      fromCurrency: optionToProjectToken || optionToVeNFT ? 'optionToken' : 'bribeOptionToken',
      contractAddress: '',
      toAmount: optionToProjectToken ? toAmount : fromAmount,
      toCurrency: optionToProjectToken ? 'projectToken' : 'veNFT',
      amountUSD,
      veNFTid,
    }
    trackEvent(eventType, eventName, parameters)
  } catch (error) {
    trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
    console.error('Failed to track options:', error)
  }
}

export const trackVoting = ({ walletAddress, gauges, epoch, totalVotingPower }: VoteParams) => {
  const eventType = 'vote'
  const eventName = 'vote'
  try {
    if (gauges?.length > 0) {
      for (let i = 0; i < gauges.length; i++) {
        const parameters = {
          walletAddress: walletAddress.substring(2),
          gaugeVoted2: gauges[i].substring(2),
          epoch,
          totalVotingPower,
        }
        trackEvent(eventType, eventName, parameters)
      }
    }
  } catch (error) {
    trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
    console.error('Failed to track voting:', error)
  }
}

export const trackIdo = ({
  walletAddress,
  amountUSD,
  amount,
  currency,
  contractAddress,
  commit,
  withdraw,
  withBonus = false,
  isWhitelisted = false,
}: IdoParams) => {
  const eventType = 'ido'
  const eventName = commit ? 'commit' : withdraw ? 'withdraw' : 'claim'
  try {
    const parameters = {
      walletAddress: walletAddress.substring(2),
      amountUSD,
      amount,
      currency,
      contractAddress: contractAddress?.substring(2),
      withBonus,
      isWhitelisted,
    }
    trackEvent(eventType, eventName, parameters)
  } catch (error) {
    trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
    console.error('Failed to track IDO:', error)
  }
}

export const trackWalletConnection = ({ walletAddress }: WalletConnectionParams) => {
  const eventType = 'wallet'
  const eventName = 'wallet_connected'
  try {
    const parameters = {
      walletAddress: walletAddress.substring(2),
      userAppWalletId: `acc-${walletAddress}`,
      onChainId: walletAddress.substring(2),
    }
    trackEvent(eventType, eventName, parameters)
    window.gtag('set', 'user_id', walletAddress.substring(2))
    window.gtag('set', 'user_properties', {
      onChainId: walletAddress.substring(2),
    })
  } catch (error) {
    trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
    console.error('Failed to track wallet connection:', error)
  }
}

export const trackClaimOptionTokens = (parameters: ClaimOptionTokenParams) => {
  const eventType = 'claim'
  const eventName = 'etoken-claim'
  try {
    trackEvent(eventType, eventName, parameters)
  } catch (error) {
    trackError({ walletAddress: parameters.walletAddress.substring(2), eventName, eventType })
    console.error('Failed to claim option tokens:', error)
  }
}

export const trackAirdrop = ({ walletAddress, amount, currency }: AirdropParams) => {
  const eventType = 'claim'
  const eventName = 'airdrop'
  try {
    const parameters = {
      walletAddress: walletAddress.substring(2),
      amount,
      currency,
    }
    trackEvent(eventType, eventName, parameters)
  } catch (error) {
    trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
    console.error('Failed to claim airdrop:', error)
  }
}

export const trackCollectIntegralFees = ({
  walletAddress,
  amount0,
  amount1,
  poolId,
  contractAddress,
  amountUSD,
}: CollectIntegralFeesParams) => {
  const eventType = 'collect'
  const eventName = 'collect-integral-fees'
  try {
    trackEvent(eventType, eventName, {
      walletAddress: walletAddress.substring(2),
      amount0,
      amount1,
      poolId,
      contractAddress: contractAddress.substring(2),
      amountUSD,
    })
  } catch (error) {
    trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
    console.error('Failed to track collect integral fees:', error)
  }
}

export const trackPerps = ({ walletAddress }: PerpsParams) => {
  const eventType = 'click'
  const eventName = 'perps'
  try {
    trackEvent(eventType, eventName, {
      walletAddress: walletAddress ? walletAddress.substring(2) : '',
    })
  } catch (error) {
    trackError({ walletAddress: walletAddress.substring(2), eventName, eventType })
    console.error('Failed to track perps:', error)
  }
}
