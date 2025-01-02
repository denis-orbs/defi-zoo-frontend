import _ from 'lodash'

import { SupportedChainIds } from '@/constant'
import CONTRACTS from '@/constant/contracts'
import { liquidityHub } from '@/modules/LiquidityHub'

import { ZERO_VALUE } from './utils'

const backendApi = 'https://api.thena.fi/api/v1'

export const fetchAssets = async (chainId: number, liquidityHubEnabled: boolean) => {
  try {
    const getTokens = async () => {
      const response = await fetch('https://zircuit-mainnet-547811d6713b.herokuapp.com/tracking/assets', {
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
    const nativeBNB = {
      address: 'BNB',
      name: 'Binance Coin',
      symbol: 'BNB',
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/WBNB.png',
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
export const fetchPools = (params: any) =>
  // TODO: Hardcoded ChainId.BSC
  console.log(params)
fetch('https://zircuit-mainnet-547811d6713b.herokuapp.com/tracking/pools')
  .then(r => r.json())
  .then(r => r)

export const fetchStats = () =>
  fetch(`${backendApi}/stats`)
    .then(r => r.json())
    .then(r => r.data)

export const fetchBscPairs = () =>
  fetch('https://ocelex-api-staging-375149134278.herokuapp.com/tracking/topPairs')
    .then(r => r.json())
    .then(r => r.data)

export const fetchOpPairs = () =>
  fetch(`${backendApi}/topPairs/204`)
    .then(r => r.json())
    .then(r => r.data)

// TODO: Params currently any
export const fetchTopTokens = async (chainId: number) => {
  try {
    const response = await fetch('https://ocelex-api-staging-375149134278.herokuapp.com/tracking/topTokens')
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
