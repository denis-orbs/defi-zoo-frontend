/* global gtag */

import { PROTOCOL_TOKEN } from '@/config'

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
  veLynxId: 'level',
}

function trackGoogle(eventType, eventName, params) {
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

export const trackSwap = ({
  walletAddress,
  router,
  fromAmount,
  fromCurrency,
  toAmount,
  toCurrency,
  fromAddress,
  toAddress,
  contractAddress,
  amountUSD,
  chainId,
}) => {
  // Check if the swap is to buy/sell project's token
  const projectTokenAddress = PROTOCOL_TOKEN[chainId].address
  let special
  if (projectTokenAddress) {
    special =
      projectTokenAddress.toLowerCase() === fromAddress.toLowerCase()
        ? 'token-sell'
        : projectTokenAddress.toLowerCase() === toAddress.toLowerCase()
          ? 'token-buy'
          : null
  }
  const eventType = 'swap'
  const parameters = {
    walletAddress: walletAddress.substring(2),
    fromAmount,
    fromCurrency,
    contractAddress: contractAddress.substring(2),
    toAmount,
    toCurrency,
    amountUSD,
    router,
    special,
    chainId,
  }
  trackEvent(eventType, 'swap', parameters)
}

export const trackRewards = ({
  walletAddress,
  amountUSD = null,
  optionAmount = null,
  pool = null,
  rebase = false,
  feesAndBribes = false,
  harvest = false,
  harvestAll = false,
}) => {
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
  const parameters = { walletAddress: walletAddress.substring(2), amountUSD, optionAmount, pool: pool?.substring(2) }
  trackEvent(eventType, eventName, parameters)
}

export const trackLiquidity = ({
  walletAddress,
  amount = null,
  amount0 = null,
  amount1 = null,
  currency,
  contractAddress,
  amountUSD,
  alm,
  add = false,
  remove = false,
  unstake = false,
}) => {
  const eventType = 'deposit'
  const eventName = remove
    ? 'remove-liquidity'
    : unstake
      ? 'unstake-liquidity'
      : add
        ? 'add-liquidity'
        : 'stake-liquidity'
  let parameters
  if (add) {
    parameters = {
      walletAddress: walletAddress.substring(2),
      amount,
      amount0,
      amount1,
      currency,
      contractAddress: contractAddress.substring(2),
      amountUSD,
      alm,
    }
  } else {
    parameters = {
      walletAddress: walletAddress.substring(2),
      amount,
      currency,
      contractAddress: contractAddress.substring(2),
      amountUSD,
      alm,
    }
  }
  trackEvent(eventType, eventName, parameters)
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
}) => {
  if (delegate) {
    const eventType = 'delegate'
    const eventName = 'delegate-veNFT'
    const parameters = {
      walletAddress: walletAddress.substring(2),
      veNFTid,
      delegatee: delegateToManager ? delegatee : delegatee.substring(2),
    }
    trackEvent(eventType, eventName, parameters)
  } else {
    const eventType = 'lock'
    const eventName = 'lock-token'
    const parameters = {
      walletAddress: walletAddress.substring(2),
      amount,
      unlockDate,
      maxLocked,
    }
    trackEvent(eventType, eventName, parameters)
  }
}

export const trackOptions = ({
  walletAddress,
  fromAmount,
  toAmount,
  amountUSD,
  optionToProjectToken = false,
  optionToVeNFT = false,
}) => {
  const eventType = 'swap'
  const eventName = optionToProjectToken
    ? 'option-to-token'
    : optionToVeNFT
      ? 'option-to-veNFT'
      : 'bribeOption-to-veNFT'
  const parameters = {
    walletAddress: walletAddress.substring(2),
    fromAmount,
    fromCurrency: optionToProjectToken || optionToVeNFT ? 'optionToken' : 'bribeOptionToken',
    contractAddress: '',
    toAmount: optionToProjectToken ? toAmount : fromAmount,
    toCurrency: optionToProjectToken ? 'projectToken' : 'veNFT',
    amountUSD,
  }
  trackEvent(eventType, eventName, parameters)
}

export const trackVoting = ({ walletAddress, gauges, epoch, totalVotingPower }) => {
  const eventType = 'vote'
  const eventName = 'vote'
  if (gauges?.length > 0) {
    for (let i = 0; i < gauges.length; i++) {
      const parameters = {
        walletAddress: walletAddress.substring(2),
        gaugeVoted: gauges[i].substring(2),
        epoch,
        totalVotingPower,
      }
      trackEvent(eventType, eventName, parameters)
    }
  }
}
