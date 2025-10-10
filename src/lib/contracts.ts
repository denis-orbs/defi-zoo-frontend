import { getChainId } from '@wagmi/core'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import {
  bribeAbi,
  ERC20Abi,
  flashRedeemerUniswapV3Abi,
  gaugeAbi,
  minterAbi,
  multiCallAbi,
  pairAbi,
  rewardsAPIAbi,
  routerAbi,
  veDistAbi,
  veNFTAbi,
  veNFTAPIAbi,
  voterAbi,
  wbnbAbi,
} from '@/constant/abi'
import { oldTcSpotAbi, tcPerpetualAbi, tcSpotAbi } from '@/constant/abi/core'
import {
  algebraAbi,
  defiedgeStrategyAbi,
  fusionQuoterAbi,
  fusionRouterAbi,
  gammaClearingAbi,
  gammaHypervisorAbi,
  gammaUniProxyAbi,
  gaugeSimpleAbi,
  ichiVaultAbi,
  steerManagerAbi,
  steerPeripheryAbi,
  vaultDepositGaurdAbi,
} from '@/constant/abi/fusion'
import { wagmiConfig } from '@/lib/wagmi'

export const getContract = (abi, addressOrAddressMap) => {
  const chainId = getChainId(wagmiConfig)
  if (!addressOrAddressMap || !abi || !chainId) return null
  let address
  if (typeof addressOrAddressMap === 'string') address = addressOrAddressMap
  else address = addressOrAddressMap[chainId]
  if (!address || address === '0x0') return null
  return { address, abi }
}

// TODO: Go through and make dynamic for specific chainIds

/** **************************************************************************************************
                                            Common
  ************************************************************************************************** */

export const getERC20Contract = address => getContract(ERC20Abi, address)

export const getTheContract = () => getContract(ERC20Abi, CONTRACTS.protocolToken)

export const getWBNBContract = () => getContract(wbnbAbi, CONTRACTS.wrappedNative)

export const getMulticallContract = () => getContract(multiCallAbi, CONTRACTS.multicall)

export const getGaugeSimpleContract = address => getContract(gaugeSimpleAbi, address)

/** **************************************************************************************************
                                            Solidly
  ************************************************************************************************** */

export const getRouterContract = () => getContract(routerAbi, CONTRACTS.solidlyRouter)

export const getVeNFTContract = () => getContract(veNFTAbi, CONTRACTS.veNFT)

export const getVeDistContract = () => getContract(veDistAbi, CONTRACTS.veDistributor)

export const getMinterContract = () => getContract(minterAbi, CONTRACTS.minter)

export const getVoterContract = () => getContract(voterAbi, CONTRACTS.voter)

export const getGaugeContract = address => getContract(gaugeAbi, address)

export const getBribeContract = address => getContract(bribeAbi, address)

export const getPairContract = address => getContract(pairAbi, address)

/** **************************************************************************************************
                                            API contracts
 ************************************************************************************************** */

export const getVeNFTAPIContract = () => getContract(veNFTAPIAbi, CONTRACTS.veNFTAPI)

export const getRewardsAPIContract = () => getContract(rewardsAPIAbi, CONTRACTS.rewardsAPI)

/** **************************************************************************************************
                                          FUSION (Algebra)
 ************************************************************************************************** */

export const getAlgebraNPMContract = () => getContract(algebraAbi, CONTRACTS.nonfungiblePositionManager)

export const getFusionRouterContract = () => getContract(fusionRouterAbi, CONTRACTS.fusionRouter)

export const getFusionQuoterContract = () => getContract(fusionQuoterAbi, CONTRACTS.fusionQuoter)

/** **************************************************************************************************
                                            Gamma
 ************************************************************************************************** */

export const getGammaUNIProxyContract = () => getContract(gammaUniProxyAbi, CONTRACTS.gammaUniProxy)

export const getGammaClearingContract = address => getContract(gammaClearingAbi, address)

export const getGammaHyperVisorContract = address => getContract(gammaHypervisorAbi, address)

/** **************************************************************************************************
                                            Defiedge
  ************************************************************************************************** */

export const getDefiedgeStrategyContract = address => getContract(defiedgeStrategyAbi, address)

/** **************************************************************************************************
                                            ICHI
  ************************************************************************************************** */

export const getVaultDepositContract = () => getContract(vaultDepositGaurdAbi, CONTRACTS.vaultDepositGuard)

export const getIchiVaultContract = address => getContract(ichiVaultAbi, address)

/** **************************************************************************************************
                                            Steer
  ************************************************************************************************** */

export const getSteerManager = address => getContract(steerManagerAbi, address)

export const getSteerPeriphery = () => getContract(steerPeripheryAbi, CONTRACTS.steerPeriphery)

/** **************************************************************************************************
                                            TC (Trading Competition)
  ************************************************************************************************** */

export const getTcSpotContract = address => getContract(tcSpotAbi, address)
export const getOldTcSpotContract = address => getContract(oldTcSpotAbi, address)

export const getTcPerpetualContract = address => getContract(tcPerpetualAbi, address)

/** **************************************************************************************************
                                            Flash Redeemer
 ************************************************************************************************** */

export const getFlashRedeemerContract = (
  chainId?: number,
): { address: Address; abi: typeof flashRedeemerUniswapV3Abi } | null => {
  const addressMap = CONTRACTS.oTokenFlashRedeemer
  if (chainId) {
    const address = addressMap[chainId]
    if (!address || address === '0x0') return null
    return { address, abi: flashRedeemerUniswapV3Abi }
  }
  return getContract(flashRedeemerUniswapV3Abi, addressMap)
}
