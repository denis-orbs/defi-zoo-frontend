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

export const getMinterContract = chainId => getContract(minterAbi, CONTRACTS.minter, chainId)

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
export const getTheNftContract = chainId => getContract(ThenianAbi, CONTRACTS.protocolNFT, chainId)

export const getNftStakingContract = chainId => getContract(stakingAbi, CONTRACTS.nftStaking, chainId)

export const getRoyaltyContract = chainId => getContract(royaltyAbi, CONTRACTS.royalty, chainId)

/** **************************************************************************************************
                                          DIBS
 ************************************************************************************************** */
export const getDibsContract = chainId => getContract(dibsAbi, CONTRACTS.dibs, chainId)

export const getDibsLotteryContract = chainId => getContract(dibsLotteryAbi, CONTRACTS.dibsLottery, chainId)

export const getMuonContract = chainId => getContract(muonAbi, CONTRACTS.muon, chainId)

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

export const getTCContract = chainId => getContract(tcManagerAbi, CONTRACTS.tcManager, chainId)

export const getTCPerpetualManagerContract = chainId =>
  getContract(tcPerpetualManagerAbi, CONTRACTS.tcPerpetualManager, chainId)

export const getTcSpotContract = (address, chainId) => getContract(tcSpotAbi, address, chainId)
export const getOldTcSpotContract = (address, chainId) => getContract(oldTcSpotAbi, address, chainId)

export const getTcPerpetualContract = (address, chainId) => getContract(tcPerpetualAbi, address, chainId)

/** **************************************************************************************************
                                            Thena ID
  ************************************************************************************************** */

export const getThenaIDContract = chainId => getContract(thenaIdAbi, CONTRACTS.protocolId, chainId)

/** **************************************************************************************************
                                            DibsRewarder
  ************************************************************************************************** */

export const getDibsRewarderContract = chainId => getContract(dibsRewarderAbi, CONTRACTS.dibsRewarder, chainId)

export const getMultiAccountContract = chainId => getContract(multiAccountAbi, CONTRACTS.multiAccount, chainId)

export const getTCPerpRewarderContract = chainId => getContract(tcPerpRewarderAbi, CONTRACTS.tcPerpRewarder, chainId)
