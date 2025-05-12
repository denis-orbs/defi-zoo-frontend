import { Asset } from './types'

const IMPORTED_TOKENS_KEY = 'imported_tokens'

export function getImportedTokens(chainId: number): Asset[] {
  try {
    const stored = localStorage.getItem(IMPORTED_TOKENS_KEY)
    if (!stored) return []
    const tokens = JSON.parse(stored)
    return tokens[chainId] || []
  } catch (error) {
    console.error('Error getting imported tokens:', error)
    return []
  }
}

export function isImportedToken(token: Asset): boolean {
  try {
    const stored = localStorage.getItem(IMPORTED_TOKENS_KEY)
    if (!stored) return false
    const tokens = JSON.parse(stored)
    const chainTokens = tokens[token.chainId] || []
    return chainTokens.some((t: Asset) => t.address.toLowerCase() === token.address.toLowerCase())
  } catch (error) {
    console.error('Error checking imported token:', error)
    return false
  }
}

export function saveImportedToken(token: Asset): void {
  try {
    const stored = localStorage.getItem(IMPORTED_TOKENS_KEY)
    const tokens = stored ? JSON.parse(stored) : {}
    const chainTokens = tokens[token.chainId] || []

    // Don't add if already exists
    if (chainTokens.some((t: Asset) => t.address.toLowerCase() === token.address.toLowerCase())) {
      return
    }

    tokens[token.chainId] = [...chainTokens, token]
    localStorage.setItem(IMPORTED_TOKENS_KEY, JSON.stringify(tokens))
  } catch (error) {
    console.error('Error saving imported token:', error)
  }
}
