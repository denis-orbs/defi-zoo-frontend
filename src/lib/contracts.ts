import { getChainId } from '@wagmi/core'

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
import { wagmiConfig } from '@/wallets/rainbowkit'

export const getContract = (abi, addressOrAddressMap) => {
  const chainId = getChainId(wagmiConfig)
  console.log('chainId:', chainId)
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

export const getVeTHEContract = () => getContract(veTHEAbi, CONTRACTS.veToken)

export const getVeDistContract = () => getContract(veDistAbi, CONTRACTS.veDistributor)

export const getMinterContract = () => getContract(minterAbi, CONTRACTS.minter)

export const getVoterContract = () => getContract(voterAbi, CONTRACTS.voter)

export const getGaugeContract = address => getContract(gaugeAbi, address)

export const getBribeContract = address => getContract(bribeAbi, address)

export const getPairContract = address => getContract(pairAbi, address)

/** **************************************************************************************************
                                            API contracts
 ************************************************************************************************** */

export const getVeTHEAPIContract = () => getContract(veTHEApiAbi, CONTRACTS.veTokenAPI)

export const getRewardsAPIContract = () => getContract(rewardsAPIAbi, CONTRACTS.rewardsAPI)

/** **************************************************************************************************
                                          theNFT (THENIANs)
 ************************************************************************************************** */
export const getTheNftContract = () => getContract(ThenianAbi, CONTRACTS.protocolNFT)

export const getNftStakingContract = () => getContract(stakingAbi, CONTRACTS.nftStaking)

export const getRoyaltyContract = () => getContract(royaltyAbi, CONTRACTS.royalty)

/** **************************************************************************************************
                                          DIBS
 ************************************************************************************************** */
export const getDibsContract = () => getContract(dibsAbi, CONTRACTS.dibs)

export const getDibsLotteryContract = () => getContract(dibsLotteryAbi, CONTRACTS.dibsLottery)

export const getMuonContract = () => getContract(muonAbi, CONTRACTS.muon)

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
                                            TC (Trading Competition)
  ************************************************************************************************** */

export const getTCContract = () => getContract(tcManagerAbi, CONTRACTS.tcManager)

export const getTCPerpetualManagerContract = () => getContract(tcPerpetualManagerAbi, CONTRACTS.tcPerpetualManager)

export const getTcSpotContract = address => getContract(tcSpotAbi, address)
export const getOldTcSpotContract = address => getContract(oldTcSpotAbi, address)

export const getTcPerpetualContract = address => getContract(tcPerpetualAbi, address)

/** **************************************************************************************************
                                            Thena ID
  ************************************************************************************************** */

export const getThenaIDContract = () => getContract(thenaIdAbi, CONTRACTS.protocolId)

/** **************************************************************************************************
                                            DibsRewarder
  ************************************************************************************************** */

export const getDibsRewarderContract = () => getContract(dibsRewarderAbi, CONTRACTS.dibsRewarder)

export const getMultiAccountContract = () => getContract(multiAccountAbi, CONTRACTS.multiAccount)

export const getTCPerpRewarderContract = () => getContract(tcPerpRewarderAbi, CONTRACTS.tcPerpRewarder)
