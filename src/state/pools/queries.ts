import { serviceUrls } from '@/config'

import { Pool } from './types'

export async function fetchPools({ chainId }: { chainId: number }): Promise<Pool[]> {
  const response = await fetch(`${serviceUrls[chainId].backend}/tracking/pools`)
  if (!response.ok) {
    throw new Error('Failed to fetch pools, Network response was not ok')
  }
  return response.json()
}
