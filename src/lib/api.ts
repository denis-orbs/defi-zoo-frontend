import _ from 'lodash'

import { CONTRACTS, serviceUrls } from '@/config'
import { SupportedChainIds } from '@/constant'
import { liquidityHub } from '@/modules/LiquidityHub'

import { ZERO_VALUE } from './utils'

export const fetchAssets = async (chainId: number, liquidityHubEnabled: boolean) => {
  try {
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

    const assets = _.uniqBy([...assetsCall, ...liquidityHubTokens], it => it.address.toLowerCase())

    const wbnbPrice = assets.find(
      asset => asset.address.toLowerCase() === CONTRACTS.wrappedNative[chainId as SupportedChainIds].toLowerCase(),
    )?.price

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
  fetch(`${serviceUrls[chainId].backend}/tracking/pools`)
    .then(r => r.json())
    .then(r => r)

export const fetchStats = (chainId: SupportedChainIds) => async () => {
  try {
    const response = await fetch(`${serviceUrls[chainId].backend}/stats`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const json = await response.json()
    console.log('fetchStats response:', json)
    return json.data
  } catch (error) {
    console.error('Error fetching stats:', error)
    return null
  }
}

export const fetchPairs = (chainId: SupportedChainIds) =>
  fetch(`${serviceUrls[chainId].backend}/tracking/topPairs`)
    .then(r => r.json())
    .then(r => r.data)

// TODO: Params currently any
export const fetchTopTokens = (chainId: SupportedChainIds) => async () => {
  try {
    const response = await fetch(`${serviceUrls[chainId].backend}/tracking/topTokens`)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    console.log('fetchTopTokens response:', data)
    return data
  } catch (error) {
    console.error('Error fetching top tokens:', error)
    return []
  }
}

export const fetchNfts = (nftId: number) =>
  fetch(`https://ipfs.io/ipfs/QmYG7JJcLxxewgCD9Az2zcnS7CCCZKa6s2738ZC2547eTn/${nftId}`).then(r => r.json())

export const fetchRevenue = () => fetch('https://flask-henlo-world.vercel.app/').then(r => r.json())
