import BigNumber from 'bignumber.js'
import clsx from 'clsx'
import { isNil, sample } from 'lodash'
import { twMerge } from 'tailwind-merge'

import { getBlockExplorerUrl, getSupportedChainById, serviceUrls } from '@/config'
import { NATIVE_CURRENCY } from '@/config/tokens'
import { NATIVE_WRAPPED } from '@/lib/sdk'
import { ExtraRewardTokensByGauge } from '@/state/pools/types'

BigNumber.config({
  EXPONENTIAL_AT: 1000,
  DECIMAL_PLACES: 20,
  ROUNDING_MODE: BigNumber.ROUND_DOWN,
})

export const ZERO_VALUE = new BigNumber(0)
export const fromWei = (number, decimals = 18) => new BigNumber(number).div(new BigNumber(10).pow(decimals))
export const toWei = (number, decimals = 18) => new BigNumber(number).times(new BigNumber(10).pow(decimals))

export const addToken = async asset => {
  // @ts-ignore
  const provider = window?.stargate?.wallet?.ethereum?.signer?.provider?.provider ?? window.ethereum
  if (provider) {
    try {
      // wasAdded is a boolean. Like any RPC method, an error can be thrown.
      const wasAdded = await provider.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20', // Initially only supports ERC-20 tokens, but eventually more!
          options: {
            address: asset.address, // The address of the token.
            symbol: asset.symbol, // A ticker symbol or shorthand, up to 5 characters.
            decimals: asset.decimals, // The number of decimals in the token.
            image: asset.logoURI, // A string URL of the token logo.
          },
        },
      })

      if (wasAdded) {
        console.log('Token Added!')
      } else {
        console.log('Your loss!')
      }
    } catch (error) {
      console.log(error)
    }
  }
}

/** Merge classes with tailwind-merge with clsx full feature */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatAddress(string) {
  return `${string?.slice(0, 4)}...${string?.slice(-4)}`
}

export function getRpcUrl(chainId) {
  return sample(getSupportedChainById(chainId).rpcUrls.default.http).toString()
}

export const formatAmount = (amount = null, shorted = false, fixed = 3, hideNegative = true) => {
  if (!amount || new BigNumber(amount).isZero()) return '0'
  const bigAmount = new BigNumber(amount)
  if (hideNegative && bigAmount.lt(new BigNumber(1).div(new BigNumber(10).pow(fixed)))) {
    return `< ${new BigNumber(1).div(new BigNumber(10).pow(fixed)).toString(10)}`
  }

  if (bigAmount.gt(1) && bigAmount.lt(1000)) {
    return bigAmount.dp(2).toFormat()
  }

  if (shorted) {
    if (bigAmount.gte(1e12)) {
      return `${bigAmount.div(1e12).dp(2).toFormat()}T`
    }

    if (bigAmount.gte(1e9)) {
      return `${bigAmount.div(1e9).dp(2).toFormat()}B`
    }

    if (bigAmount.gte(1e6)) {
      return `${bigAmount.div(1e6).dp(2).toFormat()}M`
    }

    if (bigAmount.gte(1e3)) {
      return `${bigAmount.div(1e3).dp(2).toFormat()}K`
    }
  }

  if (bigAmount.gte(1e3)) {
    return bigAmount.dp(0).toFormat()
  }

  return bigAmount.dp(fixed).toFormat()
}

export const formatPrice = (price = null) => {
  if (!price || new BigNumber(price).isZero()) return '0'
  const bigPrice = new BigNumber(price)

  if (bigPrice.gte(1)) {
    return bigPrice.dp(2).toFormat()
  }

  if (bigPrice.gte(0.009)) {
    return bigPrice.dp(3).toFormat()
  }

  const priceStr = bigPrice.toFixed(10)
  const decimalIndex = priceStr.indexOf('.')

  if (decimalIndex === -1) {
    return bigPrice.dp(2).toFormat()
  }

  let firstSignificantIndex = decimalIndex + 1
  while (firstSignificantIndex < priceStr.length && priceStr[firstSignificantIndex] === '0') {
    firstSignificantIndex++
  }

  if (firstSignificantIndex < priceStr.length) {
    const decimalPlaces = firstSignificantIndex - decimalIndex

    const formatted = bigPrice.toFixed(decimalPlaces)

    return formatted.replace(/\.?0+$/, '')
  }

  return bigPrice.dp(2).toFormat()
}

export const formatPoints = (points: number): string => {
  if (!points || points === 0) return '0'
  const bigPoints = new BigNumber(points)

  if (bigPoints.gte(1e12)) {
    return `${bigPoints.div(1e12).dp(1).toFormat()}T`
  }
  if (bigPoints.gte(1e9)) {
    return `${bigPoints.div(1e9).dp(1).toFormat()}B`
  }
  if (bigPoints.gte(1e6)) {
    return `${bigPoints.div(1e6).dp(1).toFormat()}M`
  }

  return bigPoints.dp(0).toFormat()
}

// TODO: Update docs
export const goToDoc = (url, chainId = 59411) => {
  window.open(url ?? serviceUrls[chainId].docs, '_blank')
}

export const goScan = (chainId, address, isTxn) => {
  if (isTxn) {
    window.open(`${getBlockExplorerUrl(chainId)}/tx/${address}`, '_blank')
  } else {
    window.open(`${getBlockExplorerUrl(chainId)}/address/${address}`, '_blank')
  }
}

export const isInvalidAmount = amount => !amount || Number.isNaN(Number(amount)) || Number(amount) <= 0

export const wrappedAddress = asset =>
  !asset ? null : asset.isNative ? NATIVE_WRAPPED[asset.chainId].address.toLowerCase() : asset.address

export const unwrappedSymbol = asset =>
  !asset
    ? null
    : asset.symbol === NATIVE_WRAPPED[asset.chainId].symbol
      ? NATIVE_CURRENCY[asset.chainId].symbol
      : asset.symbol

export const ordinals = n => ['st', 'nd', 'rd'][((((n + 90) % 100) - 10) % 10) - 1] || 'th'

export const sliceAddress = string => `${string?.slice(0, 6)}...${string?.slice(-4)}`

export const convertTimestamp = timeStamp => {
  const date = new Date(timeStamp * 1000)
  return date
}

export const sleep = delay =>
  new Promise(resolve => {
    setTimeout(resolve, delay)
  })

export const retry = async (callback, breakCondition, maxRetries = 3) => {
  let retries = 0

  while (retries < maxRetries) {
    if (breakCondition) {
      break
    }

    await callback()

    retries++
    await sleep(1000)
  }
}

/** Sort if null or undefined become last */
export const customSort = (a, b, isDesc) => {
  if (isNil(a) && isNil(b)) return 0
  if (isNil(a)) return 1
  if (isNil(b)) return -1
  if (a && b) {
    return (a - b) * (isDesc ? -1 : 1)
  }
  return 0
}

export const formatNumberDecimals = (value, precision) => {
  const multiplier = 10 ** (precision || 0)
  return Math.round(value * multiplier) / multiplier
}

export function isValidHttpUrl(string) {
  const pattern = new RegExp(
    '^(https?:\\/\\/)?' + // protocol
      '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' + // domain name
      '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
      '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
      '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
      '(\\#[-a-z\\d_]*)?$', // fragment locator
    'i',
  )
  return pattern.test(string)
}

export function isHexColor(string) {
  const pattern = /^[0-9A-F]{6}[0-9a-f]{0,2}$/i

  return pattern.test(string)
}

export const recursivelyDecodeResult = result => {
  if (typeof result !== 'object') {
    // Raw primitive value
    return result
  }
  try {
    const obj = result.toObject()
    if (obj._) {
      throw new Error('Decode as array, not object')
    }
    Object.keys(obj).forEach(key => {
      obj[key] = recursivelyDecodeResult(obj[key])
    })
    return obj
  } catch (err) {
    console.log(err)
    // Result is array.
    return result.toArray().map(item => recursivelyDecodeResult(item))
  }
}

export const isSmallScreen = () => {
  if (typeof window !== 'undefined') {
    return window.innerWidth < 1024
  }
  return false
}

export const objectDiff = (object, other) =>
  Object.entries(object).reduce((diffCount, [key, value]) => {
    if (other[key] !== value) return diffCount + 1
    return diffCount
  }, 0)

export const isoDateToTimeStampSeconds = isoString => Math.floor(new Date(isoString).getTime() / 1000)

export const sortAchievements = (a, b) => {
  // First, compare by groupIndex
  if (a.achievement.groupIndex < b.achievement.groupIndex) return -1
  if (a.achievement.groupIndex > b.achievement.groupIndex) return 1

  // If groupIndex is the same, compare by typeIndex
  if (a.achievement.typeIndex < b.achievement.typeIndex) return -1
  if (a.achievement.typeIndex > b.achievement.typeIndex) return 1

  // If both groupIndex and typeIndex are the same, they are equal
  return 0
}

export const rewriteS3Host = host => (host ? host.split('amazonaws.com/')[1] : null)

// Helper function to convert bigint and BigNumber values to strings recursively
export const serializeBigInts = <T extends object>(obj: T): any =>
  Object.entries(obj).reduce((acc, [key, value]) => {
    let serializedValue = value

    if (typeof value === 'bigint') {
      serializedValue = value.toString()
    } else if (value instanceof BigNumber) {
      serializedValue = value.toString()
    } else if (Array.isArray(value)) {
      serializedValue = value.map(item => (typeof item === 'object' && item !== null ? serializeBigInts(item) : item))
    } else if (typeof value === 'object' && value !== null) {
      serializedValue = serializeBigInts(value)
    }

    return { ...acc, [key]: serializedValue }
  }, {} as T)

// helper function to deserialize bigints and big numbers
export const deserializeBigInts = <T extends object | any[]>(obj: T): any => {
  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map(item => (typeof item === 'object' && item !== null ? deserializeBigInts(item) : item))
  }

  // Handle objects
  return Object.entries(obj).reduce((acc, [key, value]) => {
    let deserializedValue = value

    if (typeof value === 'string' && /^-?\d*\.?\d+$/.test(value)) {
      // Convert any valid numeric string to BigNumber
      deserializedValue = new BigNumber(value)
    } else if (Array.isArray(value)) {
      deserializedValue = value.map(item =>
        typeof item === 'object' && item !== null ? deserializeBigInts(item) : item,
      )
    } else if (typeof value === 'object' && value !== null) {
      deserializedValue = deserializeBigInts(value)
    }

    return { ...acc, [key]: deserializedValue }
  }, {} as T)
}

export const isValidAddress = (address: string): boolean =>
  typeof address === 'string' && address.startsWith('0x') && address.length === 42

// Helper function to collect extra reward tokens from positions with rewards
export const collectExtraRewardTokens = (positionsWithRewards: any[]): ExtraRewardTokensByGauge => {
  const extraRewardTokensByGauge: ExtraRewardTokensByGauge = {}

  positionsWithRewards.forEach(position => {
    if (!position.subpools) {
      const extraRewardTokens =
        position.account?.extraRewards?.filter(reward => reward.amount.gt(0)).map(reward => reward.address) || []
      if (extraRewardTokens.length > 0) {
        extraRewardTokensByGauge[position.gauge.address] = extraRewardTokens
      }
    } else {
      position.subpools?.forEach(pool => {
        if (pool?.account?.earnedUsd?.gt(0)) {
          const extraRewardTokens =
            pool.account?.extraRewards?.filter(reward => reward.amount.gt(0)).map(reward => reward.address) || []

          if (extraRewardTokens.length > 0) {
            extraRewardTokensByGauge[pool.gauge.address] = extraRewardTokens
          }
        }
      })
    }
  })

  return extraRewardTokensByGauge
}

/**
 * Formats a numeric value for display, handling very small, large, and negative values.
 * - For values close to zero, displays as '< minAmount'.
 * - For small values, displays with specified decimal places.
 * - For large values, uses compact notation or infinity symbol.
 *
 * @param {string | number} amount - The value to format.
 * @param {number} [decimals=3] - Number of decimal places for small values.
 * @returns {string} The formatted string representation of the value.
 */
export function formatMaxMinPrice(amount: string | number, decimals = 3): string {
  const amountNum = Number(amount)
  const isNegative = amountNum < 0
  const absAmount = Math.abs(amountNum)
  const minAmount = 1 / 10 ** decimals

  if (absAmount === 0) return '0'
  if (absAmount < minAmount) return `${isNegative ? '-<' : '<'} ${minAmount}`
  if (absAmount < 1) {
    return `${isNegative ? '-' : ''}${Number((Math.floor(absAmount / minAmount) * minAmount).toFixed(decimals)).toString()}`
  }
  if (absAmount < 1_000) {
    return `${isNegative ? '-' : ''}${(Math.floor(absAmount * 100) / 100).toLocaleString('en-us', {
      maximumFractionDigits: 2,
    })}`
  }
  if (absAmount < 1_000_000_000) {
    return `${isNegative ? '-' : ''}${Math.floor(absAmount).toLocaleString('en-us', {
      maximumFractionDigits: 0,
    })}`
  }
  if (absAmount < 1 * 10 ** 18) {
    return `${isNegative ? '-' : ''}${Math.floor(absAmount).toLocaleString('en-us', {
      notation: 'compact',
      maximumFractionDigits: 0,
    })}`
  }

  return isNegative ? '-∞' : '∞'
}
