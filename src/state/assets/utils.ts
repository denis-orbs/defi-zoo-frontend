import { Asset } from './types'

export const findTokenBalance = (assets: Asset[] | undefined, tokenAddress: string): Asset | undefined => {
  if (!assets) return undefined
  return assets.find(asset => asset?.address?.toLowerCase() === tokenAddress?.toLowerCase())
}
