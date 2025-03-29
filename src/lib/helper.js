import { zeroAddress } from 'viem'

import { NATIVE } from '@/lib/sdk'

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

export function fetchPrice(address, baseAssets, chainId = null) {
  const isNative = address?.toLowerCase() === zeroAddress
  if (baseAssets.length > 0 && address) {
    const asset = baseAssets.find(ele =>
      isNative
        ? ele.address.toLowerCase() === NATIVE.onChain(chainId)?.wrapped?.address?.toLowerCase()
        : ele.address.toLowerCase() === address.toLowerCase(),
    )
    return asset ? asset.price : 0
  }
  return 0
}

export const getAlm = pool => {
  if (pool.title.includes('Gamma')) return 'Gamma'
  if (pool.title.includes('Steer')) return 'Steer'
  if (pool.title.includes('Clip')) return 'Clip Finance'
  if (pool.title.includes('Yield')) return 'Ichi'
  if (!pool.isFusion && (pool.type.includes('Volatile') || pool.type.includes('Stable'))) return 'V1'
  return 'Undefined'
}
