import _ from 'lodash'

import { CONTRACTS, serviceUrls } from '@/config'
import { SupportedChainIds } from '@/constant'
import { liquidityHub } from '@/modules/LiquidityHub'

import { ZERO_VALUE } from './utils'

export const fetchAssets = async (chainId: number, liquidityHubEnabled: boolean) => {
  try {
    console.log(chainId, 'chainId')
    console.log(chainId, 'chainId')
    console.log(chainId, 'chainId')
    console.log(chainId, 'chainId')

    const getTokens = async () => {
      const response = await fetch(`${serviceUrls[chainId].backend}/tracking/assets`, {
        method: 'get',
      })
      return response.json()
    }

    const [assetsCall, liquidityHubTokens] = await Promise.all([
      getTokens(),
      liquidityHub.getTokens(liquidityHubEnabled),
    ])

    console.log(assetsCall, 'assetsCall')
    console.log(liquidityHubTokens, 'liquidityHubTokens')

    console.log(assetsCall, 'assetsCall')
    console.log(liquidityHubTokens, 'liquidityHubTokens')

    const assets = _.uniqBy([...assetsCall, ...liquidityHubTokens], it => it.address.toLowerCase())

    console.log(chainId, 'in assets')
    console.log(chainId)
    console.log(chainId)
    console.log(chainId)
    console.log(chainId)

    const wbnbPrice = assets.find(
      asset => asset.address.toLowerCase() === CONTRACTS.wrappedNative[chainId as SupportedChainIds].toLowerCase(),
    )?.price

    console.log('ASSETS i call', assets)
    console.log('ASSETS i call', assets)
    // TODO: get this fixed
    const nativeBNB = {
      address: 'ETH',
      name: 'Ethereum',
      symbol: 'ETH',
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/ETH.png',
      price: wbnbPrice,
    }
    assets.unshift(nativeBNB)
    console.log('ASSETS i shift', assets)
    console.log('ASSETS i shift', assets)

    return assets.map(item => ({
      ...item,
      chainId,
      balance: ZERO_VALUE,
    }))
  } catch (ex) {
    console.error('get assets had error', ex)
    return null
  }
}

// TODO: Params currently any
export const fetchPools = (chainId: SupportedChainIds) =>
  // TODO: Hardcoded ChainId.BSC
  fetch(`${serviceUrls[chainId].backend}/tracking/pools`)
    .then(r => r.json())
    .then(r => r)

export const fetchStats = (chainId: SupportedChainIds) =>
  fetch(`${serviceUrls[chainId].backend}/stats`)
    .then(r => r.json())
    .then(r => r.data)

export const fetchPairs = (chainId: SupportedChainIds) =>
  fetch(`${serviceUrls[chainId].backend}/tracking/topPairs`)
    .then(r => r.json())
    .then(r => r.data)

// TODO: Params currently any
export const fetchTopTokens = async (chainId: SupportedChainIds) => {
  try {
    const response = await fetch(`${serviceUrls[chainId].backend}/tracking/topTokens`)
    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error fetching top tokens:', error, chainId)
    return []
  }
}

export const fetchNfts = (nftId: number) =>
  fetch(`https://ipfs.io/ipfs/QmYG7JJcLxxewgCD9Az2zcnS7CCCZKa6s2738ZC2547eTn/${nftId}`).then(r => r.json())

export const fetchRevenue = () => fetch('https://flask-henlo-world.vercel.app/').then(r => r.json())
