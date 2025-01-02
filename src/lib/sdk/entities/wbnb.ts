import { bsc, linea, zircuit } from 'viem/chains'

import { Token } from './token'

/**
 * Known WBNB implementation addresses, used in our implementation of Ether#wrapped
 */
export const WBNB: { [chainId: number]: Token } = {
  [bsc.id]: new Token(bsc.id, '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c', 18, 'WBNB', 'Wrapped BNB'),
  [linea.id]: new Token(linea.id, '0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f', 18, 'WBNB', 'Wrapped BNB'),
  [zircuit.id]: new Token(zircuit.id, '0x4200000000000000000000000000000000000006', 18, 'WBNB', 'Wrapped BNB'),
}
