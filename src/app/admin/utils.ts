export const ADMIN_PASSWORD_HASH = '57aaa22f5106e0367a2a39463b738d1fad646e961f6759b17ce98f2bb751f44d'

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('')
}

export interface BribeDistribution {
  address: string
  amount: string
}

export interface LastBribeTx {
  hash: string
  amounts: Array<{
    amount: string
    recipient: string
  }>
  timestamp: number
}

export interface VoteDistribution {
  address: string
  percentage: string
}

export interface LastVoteTx {
  hash: string
  votes: Array<{
    address: string
    percentage: string
  }>
  timestamp: number
}
