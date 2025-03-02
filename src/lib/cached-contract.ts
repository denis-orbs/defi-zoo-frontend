import { readContract, readContracts } from '@wagmi/core'
import { LRUCache } from 'lru-cache'
import { Address } from 'viem'

import { wagmiConfig } from '@/lib/wagmi'

// Create a cache with a maximum of 500 items that expire after 1 minute
const contractCache = new LRUCache<string, any>({
  max: 500,
  ttl: 60 * 1000, // 1 minute in milliseconds
})

// Function to create a cache key from contract parameters
function createCacheKey(address: Address, abi: any, functionName: string, args?: any[]): string {
  return `${address.toLowerCase()}_${functionName}_${args ? JSON.stringify(args) : 'noargs'}`
}

// Cached version of readContract
export async function cachedReadContract(params: {
  address: Address
  abi: any
  functionName: string
  args?: any[]
  chainId?: number
}): Promise<any> {
  const cacheKey = createCacheKey(params.address, params.abi, params.functionName, params.args)

  // Check if we have a cached result
  const cachedResult = contractCache.get(cacheKey)
  if (cachedResult) {
    console.log(`Cache hit for ${params.functionName}`)
    return cachedResult
  }

  // No cache hit, make the actual call
  console.log(`Cache miss for ${params.functionName}`)
  // @ts-ignore
  const result = await readContract(wagmiConfig, params)

  // Store in cache
  contractCache.set(cacheKey, result)

  return result
}

// Cached version of readContracts
export async function cachedReadContracts(params: {
  contracts: {
    address: Address
    abi: any
    functionName: string
    args?: any[]
  }[]
  allowFailure?: boolean
}): Promise<any[]> {
  // Check if we have all the results in cache
  const cachedResults = params.contracts.map(contract => {
    const cacheKey = createCacheKey(contract.address, contract.abi, contract.functionName, contract.args)
    return {
      cacheKey,
      result: contractCache.get(cacheKey),
      contract,
    }
  })

  // If all results are in cache, return them
  const allCached = cachedResults.every(item => item.result !== undefined)
  if (allCached) {
    console.log('Full cache hit for batch contract call')
    return cachedResults.map(item => ({
      result: item.result,
      status: 'success',
    }))
  }

  // Otherwise, execute the full batch call
  console.log('Cache miss for batch contract call, fetching...')
  // @ts-ignore
  const results = await readContracts(wagmiConfig, params)

  // Store each result in cache
  cachedResults.forEach((item, index) => {
    // @ts-ignore
    if (results[index].status === 'success') {
      // @ts-ignore
      contractCache.set(item.cacheKey, results[index].result)
    }
  })

  return results
}
