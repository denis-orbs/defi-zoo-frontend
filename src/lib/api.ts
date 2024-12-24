import _ from 'lodash'
import { ChainId } from 'thena-sdk-core/dist'

import { SupportedChainsIds } from '@/constant'
import CONTRACTS from '@/constant/contracts'
import { liquidityHub } from '@/modules/LiquidityHub'

import { ZERO_VALUE } from './utils'

const backendApi = 'https://api.thena.fi/api/v1'

export const fetchAssets = async (networkId: SupportedChainsIds, liquidityHubEnabled: boolean) => {
  try {
    const getTokens = async () => {
      const response = await fetch(`${backendApi}/assets`, {
        method: 'get',
      })
      return response.json()
    }

    const [assetsCall, liquidityHubTokens] = await Promise.all([
      getTokens(),
      liquidityHub.getTokens(liquidityHubEnabled),
    ])
    const assets = _.filter(
      _.uniqBy([...assetsCall.data, ...liquidityHubTokens], it => it.address.toLowerCase()),
      it => it.chainId === networkId,
    )

    const wbnbPrice = assets.find(
      asset => asset.address.toLowerCase() === CONTRACTS.wrappedNative[networkId as ChainId].toLowerCase(),
    )?.price

    const nativeBNB = {
      address: 'BNB',
      name: 'Binance Coin',
      symbol: 'BNB',
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/WBNB.png',
      price: wbnbPrice,
    }
    assets.unshift(nativeBNB)
    return assets.map(item => ({
      ...item,
      chainId: networkId,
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
  fetch(`${backendApi}/${params[1] === ChainId.BSC ? 'fusions' : 'opfusions'}`)
    .then(r => r.json())
    .then(r => r.data)

export const fetchStats = () =>
  fetch(`${backendApi}/stats`)
    .then(r => r.json())
    .then(r => r.data)

export const fetchBscPairs = () =>
  fetch(`${backendApi}/topPairs/56`)
    .then(r => r.json())
    .then(r => r.data)

export const fetchOpPairs = () =>
  fetch(`${backendApi}/topPairs/204`)
    .then(r => r.json())
    .then(r => r.data)

// TODO: Params currently any
export const fetchTopTokens = (params: any) =>
  fetch(`${backendApi}/topTokens/${params[1]}`)
    .then(r => r.json())
    .then(r => r.data)

export const fetchNfts = (nftId: number) =>
  fetch(`https://ipfs.io/ipfs/QmYG7JJcLxxewgCD9Az2zcnS7CCCZKa6s2738ZC2547eTn/${nftId}`).then(r => r.json())

export const fetchRevenue = () => fetch('https://flask-henlo-world.vercel.app/').then(r => r.json())
