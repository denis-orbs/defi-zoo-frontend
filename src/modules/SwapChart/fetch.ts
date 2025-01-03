import dayjs from 'dayjs'
import request from 'graphql-request'
import mapValues from 'lodash/mapValues'
import orderBy from 'lodash/orderBy'

import { FUSION_MULTI_CHAIN_START_TIME } from '@/constant'
import { fusionClient, v1Client } from '@/lib/graphql'
import { getBlocksFromTimestamps, multiQuery } from '@/lib/subgraph'

import { getDerivedPrices, getDerivedPricesQueryConstructor, getTVL } from './queries'

const PROTOCOL = ['v1', 'fusion']

export const PairDataTimeWindow = {
  DAY: 'DAY',
  WEEK: 'WEEK',
  MONTH: 'MONTH',
  YEAR: 'YEAR',
}

export const getTokenBestTvlProtocol = async (tokenAddress, chainId) => {
  const [v1, fusion] = await Promise.allSettled([
    request(v1Client[chainId].url, getTVL(tokenAddress.toLowerCase())),
    request(fusionClient[chainId].url, getTVL(tokenAddress.toLowerCase(), true)),
  ])

  const results: any[] = [v1, fusion]
  let bestProtocol = 'v1'
  let bestTVL = 0
  for (const [index, result] of results.entries()) {
    if (result.status === 'fulfilled' && result.value && result.value.token) {
      if (+result.value.token.totalValueLocked > bestTVL) {
        bestTVL = +result.value.token.totalValueLocked
        bestProtocol = PROTOCOL[index]
      }
    }
  }

  return bestProtocol
}

const getTokenDerivedUSDCPrices = async (tokenAddress, blocks, endpoint, isFusion) => {
  const rawPrices = await multiQuery(
    getDerivedPricesQueryConstructor,
    getDerivedPrices(tokenAddress, blocks, isFusion),
    endpoint,
    200,
  )

  if (!rawPrices) {
    console.error('Price data failed to load')
    return null
  }

  const prices = mapValues(rawPrices, (value: any) => value.derivedUSD)

  // format token BNB price results
  const tokenPrices = []

  // Get Token prices in BNB
  Object.keys(prices).forEach(priceKey => {
    const timestamp = priceKey.split('t')[1]
    if (timestamp) {
      tokenPrices.push({
        tokenAddress,
        timestamp,
        derivedUSD: prices[priceKey] ? parseFloat(prices[priceKey]) : 0,
      })
    }
  })

  return orderBy(tokenPrices, tokenPrice => parseInt(tokenPrice.timestamp, 10))
}

const getInterval = timeWindow => {
  switch (timeWindow) {
    case PairDataTimeWindow.DAY:
      return 3600
    case PairDataTimeWindow.WEEK:
      return 3600 * 4
    case PairDataTimeWindow.MONTH:
      return 3600 * 24
    case PairDataTimeWindow.YEAR:
      return 3600 * 24 * 15
    default:
      return 3600 * 4
  }
}

const getSkipDaysToStart = timeWindow => {
  switch (timeWindow) {
    case PairDataTimeWindow.DAY:
      return 1
    case PairDataTimeWindow.WEEK:
      return 7
    case PairDataTimeWindow.MONTH:
      return 30
    case PairDataTimeWindow.YEAR:
      return 365
    default:
      return 7
  }
}

// Fetches derivedBnb values for tokens to calculate derived price
// Used when no direct pool is available
export const fetchDerivedPriceData = async (
  token0Address,
  token1Address,
  timeWindow,
  protocol0,
  protocol1,
  chainId,
) => {
  const interval = getInterval(timeWindow)
  const endTimestamp = dayjs()
  const endTimestampUnix = endTimestamp.unix()
  const startTimestamp = Math.max(
    endTimestamp.subtract(getSkipDaysToStart(timeWindow), 'days').startOf('hour').unix(),
    FUSION_MULTI_CHAIN_START_TIME[chainId],
  )
  const timestamps = []
  let time = startTimestamp

  while (time <= endTimestampUnix) {
    timestamps.push(time)
    time += interval
  }

  const blocks = await getBlocksFromTimestamps(timestamps, 'asc', 500, chainId)
  if (!blocks || blocks.length === 0) {
    console.error('Error fetching blocks for timestamps', timestamps)
    return null
  }
  console.log(token0Address, token1Address, timeWindow, protocol0, protocol1, chainId)
  console.log(token0Address, token1Address, timeWindow, protocol0, protocol1, chainId)
  console.log(token0Address, token1Address, timeWindow, protocol0, protocol1, chainId)
  const [token0DerivedUSD, token1DerivedUSD] = await Promise.all([
    getTokenDerivedUSDCPrices(token0Address, blocks, v1Client[chainId].url, protocol0 === PROTOCOL[1]),
    getTokenDerivedUSDCPrices(token1Address, blocks, fusionClient[chainId].url, protocol1 === PROTOCOL[1]),
  ])
  return { token0DerivedUSD, token1DerivedUSD }
}
