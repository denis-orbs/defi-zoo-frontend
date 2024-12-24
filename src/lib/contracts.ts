import { ChainId } from 'thena-sdk-core'

import {
  bribeAbi,
  dibsAbi,
  dibsLotteryAbi,
  dibsRewarderAbi,
  ERC20Abi,
  gaugeAbi,
  minterAbi,
  multiCallAbi,
  muonAbi,
  pairAbi,
  rewardsAPIAbi,
  routerAbi,
  royaltyAbi,
  stakingAbi,
  ThenianAbi,
  veDistAbi,
  veTHEAbi,
  veTHEApiAbi,
  voterAbi,
  wbnbAbi,
} from '@/constant/abi'
import {
  multiAccountAbi,
  oldTcSpotAbi,
  tcManagerAbi,
  tcPerpetualAbi,
  tcPerpetualManagerAbi,
  tcPerpRewarderAbi,
  tcSpotAbi,
  thenaIdAbi,
} from '@/constant/abi/core'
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
  vaultDepositGaurdAbi,
} from '@/constant/abi/fusion'
import CONTRACTS from '@/constant/contracts'

export const getContract = (abi, addressOrAddressMap, chainId) => {
  if (!addressOrAddressMap || !abi || !chainId) return null
  let address
  if (typeof addressOrAddressMap === 'string') address = addressOrAddressMap
  else address = addressOrAddressMap[chainId]
  if (!address) return null
  return { address, abi }
}

// TODO: Go through and make dynamic for specific chainIds

/** **************************************************************************************************
                                            Common
  ************************************************************************************************** */

export const getERC20Contract = (address, chainId) => getContract(ERC20Abi, address, chainId)

export const getTheContract = chainId => getContract(ERC20Abi, CONTRACTS.protocolToken, chainId)

export const getWBNBContract = chainId => getContract(wbnbAbi, CONTRACTS.wrappedNative, chainId)

export const getMulticallContract = chainId => getContract(multiCallAbi, CONTRACTS.multicall, chainId)

export const getGaugeSimpleContract = (address, chainId) => getContract(gaugeSimpleAbi, address, chainId)

/** **************************************************************************************************
                                            Solidly
  ************************************************************************************************** */

export const getRouterContract = chainId => getContract(routerAbi, CONTRACTS.solidlyRouter, chainId)

export const getVeTHEContract = chainId => getContract(veTHEAbi, CONTRACTS.veToken, chainId)

export const getVeDistContract = chainId => getContract(veDistAbi, CONTRACTS.veDistributor, chainId)

export const getMinterContract = () => getContract(minterAbi, CONTRACTS.minter, ChainId.BSC)

export const getVoterContract = chainId => getContract(voterAbi, CONTRACTS.voter, chainId)

export const getGaugeContract = (address, chainId) => getContract(gaugeAbi, address, chainId)

export const getBribeContract = (address, chainId) => getContract(bribeAbi, address, chainId)

export const getPairContract = (address, chainId) => getContract(pairAbi, address, chainId)

/** **************************************************************************************************
                                            API contracts
 ************************************************************************************************** */

export const getVeTHEAPIContract = chainId => getContract(veTHEApiAbi, CONTRACTS.veTokenAPI, chainId)

export const getRewardsAPIContract = chainId => getContract(rewardsAPIAbi, CONTRACTS.rewardsAPI, chainId)

/** **************************************************************************************************
                                          theNFT (THENIANs)
 ************************************************************************************************** */
export const getTheNftContract = () => getContract(ThenianAbi, CONTRACTS.protocolNFT, ChainId.BSC)

export const getNftStakingContract = () => getContract(stakingAbi, CONTRACTS.nftStaking, ChainId.BSC)

export const getRoyaltyContract = () => getContract(royaltyAbi, CONTRACTS.royalty, ChainId.BSC)

/** **************************************************************************************************
                                          DIBS
 ************************************************************************************************** */
export const getDibsContract = () => getContract(dibsAbi, CONTRACTS.dibs, ChainId.BSC)

export const getDibsLotteryContract = () => getContract(dibsLotteryAbi, CONTRACTS.dibsLottery, ChainId.BSC)

export const getMuonContract = () => getContract(muonAbi, CONTRACTS.muon, ChainId.BSC)

/** **************************************************************************************************
                                          FUSION (Algebra)
 ************************************************************************************************** */

export const getAlgebraNPMContract = chainId => getContract(algebraAbi, CONTRACTS.nonfungiblePositionManager, chainId)

export const getFusionRouterContract = chainId => getContract(fusionRouterAbi, CONTRACTS.fusionRouter, chainId)

export const getFusionQuoterContract = chainId => getContract(fusionQuoterAbi, CONTRACTS.fusionQuoter, chainId)

/** **************************************************************************************************
                                            Gamma
 ************************************************************************************************** */

export const getGammaUNIProxyContract = chainId => getContract(gammaUniProxyAbi, CONTRACTS.gammaUniProxy, chainId)

export const getGammaClearingContract = (address, chainId) => getContract(gammaClearingAbi, address, chainId)

export const getGammaHyperVisorContract = (address, chainId) => getContract(gammaHypervisorAbi, address, chainId)

/** **************************************************************************************************
                                            Defiedge
  ************************************************************************************************** */

export const getDefiedgeStrategyContract = (address, chainId) => getContract(defiedgeStrategyAbi, address, chainId)

/** **************************************************************************************************
                                            ICHI
  ************************************************************************************************** */

export const getVaultDepositContract = chainId =>
  getContract(vaultDepositGaurdAbi, CONTRACTS.vaultDepositGuard, chainId)

export const getIchiVaultContract = (address, chainId) => getContract(ichiVaultAbi, address, chainId)

/** **************************************************************************************************
                                            TC (Trading Competition)
  ************************************************************************************************** */

export const getTCContract = () => getContract(tcManagerAbi, CONTRACTS.tcManager, ChainId.BSC)

export const getTCPerpetualManagerContract = () =>
  getContract(tcPerpetualManagerAbi, CONTRACTS.tcPerpetualManager, ChainId.BSC)

export const getTcSpotContract = address => getContract(tcSpotAbi, address, ChainId.BSC)
export const getOldTcSpotContract = address => getContract(oldTcSpotAbi, address, ChainId.BSC)

export const getTcPerpetualContract = address => getContract(tcPerpetualAbi, address, ChainId.BSC)

/** **************************************************************************************************
                                            Thena ID
  ************************************************************************************************** */

export const getThenaIDContract = () => getContract(thenaIdAbi, CONTRACTS.protocolId, ChainId.BSC)

/** **************************************************************************************************
                                            DibsRewarder
  ************************************************************************************************** */

export const getDibsRewarderContract = chainId => getContract(dibsRewarderAbi, CONTRACTS.dibsRewarder, chainId)

export const getMultiAccountContract = () => getContract(multiAccountAbi, CONTRACTS.multiAccount, ChainId.BSC)

export const getTCPerpRewarderContract = () => getContract(tcPerpRewarderAbi, CONTRACTS.tcPerpRewarder, ChainId.BSC)
