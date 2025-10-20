import { parseUnits } from 'viem'

import { DEXSCREENER_ENDPOINT } from '@/config'

export function getFromLocalStorage(key) {
  if (typeof window !== 'undefined') {
    return window.localStorage.getItem(key)
  }
  return null
}

export function getFromSessionStorage(key) {
  if (typeof sessionStorage !== 'undefined') {
    return sessionStorage.getItem(key)
  }
  return null
}

// Captures 0x + 4 characters, then the last 4 characters.
const truncateRegex = /^(0x[a-zA-Z0-9]{3})[a-zA-Z0-9]+([a-zA-Z0-9]{3})$/

/**
 * Truncates an ethereum address to the format 0x0000…0000
 * @param address Full address to truncate
 * @returns Truncated address
 */
export const truncateEthAddress = address => {
  const match = address.match(truncateRegex)
  if (!match) return address
  return `${match[1]}…${match[2]}`
}

export const getDexScreenerPrice = async address => {
  try {
    const queryUrl = DEXSCREENER_ENDPOINT + address
    const response = await fetch(queryUrl, {
      method: 'get',
    })
    const res = await response.json()
    if (!res.pairs || !Array.isArray(res.pairs)) {
      return 0
    }
    const found = res.pairs.find(pair => pair.baseToken?.address?.toLowerCase() === address.toLowerCase())
    if (!found) {
      return 0
    }
    const price = Number(found.priceUsd)
    if (isNaN(price) || price <= 0) {
      return 0
    }
    return price
  } catch (error) {
    console.error(`[asset] dexscreener api error: ${error}`)
    return 0
  }
}

export async function fetchPrice(address, baseAssets) {
  if (baseAssets.length > 0 && address) {
    const asset = baseAssets.find(ele => ele.address.toLowerCase() === address.toLowerCase())
    if (!asset || !asset.price) {
      const price = await getDexScreenerPrice(address)
      return price
    }
    return asset ? asset.price : 0
  }
  return 0
}

export const getAlm = pool => {
  if (pool.manager?.toLowerCase().includes('gamma')) return 'Gamma'
  if (pool.manager?.toLowerCase().includes('steer')) return 'Steer'
  if (pool.manager?.toLowerCase().includes('clip')) return 'Clipfinance'
  if (pool.manager?.toLowerCase().includes('ichi')) return 'Ichi'
  if (
    !pool.isFusion &&
    (pool.type?.toLowerCase().includes('volatile') || pool.type?.toLowerCase().includes('stable'))
  ) {
    return 'V1'
  }
  return 'Undefined'
}

export function safeParseUnits(value, decimals) {
  let str = ''
  if (typeof value === 'number') {
    const precision = decimals + 2
    str = value.toFixed(precision)
  } else {
    str = value
  }
  return parseUnits(str, decimals).toString()
}
