/* eslint-disable unused-imports/no-unused-vars, no-shadow */
import { Address } from 'viem'
import { linea, zircuit } from 'viem/chains'

import { SupportedChainIds } from './chains'

export enum ContractName {
  ProtocolToken = 'protocolToken',
  WrappedNative = 'wrappedNative',
  Multicall = 'multicall',
  SolidlyRouter = 'solidlyRouter',
  Factory = 'factory',
  ProtocolNFT = 'protocolNFT',
  VEToken = 'veToken',
  VEDistributer = 'veDistributor',
  Voter = 'voter',
  Minter = 'minter',
  PairAPI = 'pairAPI',
  VETokenAPI = 'veTokenAPI',
  RewardsAPI = 'rewardsAPI',
  Staking = 'staking',
  NFTStaking = 'nftStaking',
  Royalty = 'royalty',
  Dibs = 'dibs',
  DibsLottery = 'dibsLottery',
  Muon = 'muon',
  OpenOcean = 'openOcean',
  Odos = 'odos',
  TCManager = 'tcManager',
  TCPerpetualManager = 'tcPerpetualManager',
  FusionRouter = 'fusionRouter',
  FusionQuoter = 'fusionQuoter',
  NonfungiblePositionManager = 'nonfungiblePositionManager',
  GammaUniProxy = 'gammaUniProxy',
  VaultDepositGuard = 'vaultDepositGuard',
  VaultDeployer = 'vaultDeployer',
  ProtocolId = 'protocolId',
  DibsRewarder = 'dibsRewarder',
  MultiAccount = 'multiAccount',
  TcPerpRewarder = 'tcPerpRewarder',
}

const CONTRACTS: Record<ContractName, Record<SupportedChainIds, Address>> = {
  [ContractName.ProtocolToken]: {
    [linea.id]: '0x1a51b19CE03dbE0Cb44C1528E34a7EDD7771E9Af',
    [zircuit.id]: '0x58024021Fe3eF613fA76e2f36A3Da97eb1454C36',
  },
  [ContractName.WrappedNative]: {
    [linea.id]: '0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f',
    [zircuit.id]: '0x4200000000000000000000000000000000000006',
  },
  [ContractName.Multicall]: {
    [linea.id]: '0xcA11bde05977b3631167028862bE2a173976CA11',
    [zircuit.id]: '0xcA11bde05977b3631167028862bE2a173976CA11',
  },
  [ContractName.SolidlyRouter]: {
    [linea.id]: '0x610D2f07b7EdC67565160F587F37636194C34E74',
    [zircuit.id]: '0xF163C8bE86FeE865D909CF2620a39f10000750Df',
  },
  [ContractName.Factory]: {
    [linea.id]: '0xBc7695Fd00E3b32D08124b7a4287493aEE99f9ee',
    [zircuit.id]: '0xDd018347C29a27088eb2d0BF0637d9A05b30666c',
  },
  [ContractName.ProtocolNFT]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.VEToken]: {
    [linea.id]: '0x3Bc834805980667D64C8f709535590fB6f8FD2A4',
    [zircuit.id]: '0x652DD05bBD9c7FBF6faF3aE0fCa0F75a1cb233C8',
  },
  [ContractName.VEDistributer]: {
    [linea.id]: '0x2222C569387b2A98fE1A9350F2caCDe918910EE4',
    [zircuit.id]: '0xcc40c2359B62Ce6ae501176da3198A0Cd170c407',
  },
  [ContractName.Voter]: {
    [linea.id]: '0x0B2c83B6e39E32f694a86633B4d1Fe69d13b63c5',
    [zircuit.id]: '0x426bD5345B024a7E70CdEc62886417Ec715e78B5',
  },
  [ContractName.Minter]: {
    [linea.id]: '0x9030ae4D0997658de58D274f79d3074B1BeB19D4',
    [zircuit.id]: '0x4257EbC433872aFf46D9fc85920B6A373fc56B97',
  },
  [ContractName.PairAPI]: {
    [linea.id]: '0x6c84329CC8c37376eb32db50a17F3bFc917c3665',
    [zircuit.id]: '0x0b4158e310AE236042203322f618Cde047289b3F',
  },
  [ContractName.VETokenAPI]: {
    [linea.id]: '0x8297F18d1e55013620f46fDA07FF59f393796672',
    [zircuit.id]: '0x9D6676023e4566A5E600fCC998AF6c2439b95B03',
  },
  [ContractName.RewardsAPI]: {
    [linea.id]: '0x6DC1dff60096195c9d4c2B89C4Bd64C3644F8b41',
    [zircuit.id]: '0x361936e61585DeaE3D7888D1CAec0EfA6F80588a',
  },
  [ContractName.Staking]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.NFTStaking]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.Royalty]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.Dibs]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.DibsLottery]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.Muon]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.OpenOcean]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.Odos]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.TCManager]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.TCPerpetualManager]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.FusionRouter]: {
    [linea.id]: '0x3921e8cb45B17fC029A0a6dE958330ca4e583390',
    [zircuit.id]: '0xf7dBA3A7270E5f2133608a927260593d0F71ea12',
  },
  [ContractName.FusionQuoter]: {
    [linea.id]: '0x851d97Fd7823E44193d227682e32234ef8CaC83e',
    [zircuit.id]: '0xAc817700aDf3D5CE136186C173C8E0B2bfF566C1',
  },
  [ContractName.NonfungiblePositionManager]: {
    [linea.id]: '0x5D3D9E20ad27dd61182505230D1bD075bd249E4B',
    [zircuit.id]: '0x4AB74F39f260C31059F679A69F726C75cF3c2fea',
  },
  [ContractName.GammaUniProxy]: {
    [linea.id]: '0xFc13Ebe7FEB9595D70195E9168aA7F3acE153621',
    [zircuit.id]: '0x41Be49Fb2eB229722E40626E2D92A490979c53D9',
  },
  [ContractName.VaultDepositGuard]: {
    [linea.id]: '0x57C9d919AEA56171506cfb62B60ce76be0A079DF',
    [zircuit.id]: '0x259743Ff627313D55b6a15735bD40Aa9aC4D6aDE',
  },
  [ContractName.VaultDeployer]: {
    [linea.id]: '0x75178e0a2829B73E3AE4C21eE64F4B684085392a',
    [zircuit.id]: '0x8fC4aFAA9B4C3cbE97F08e040e945411EFb18993',
  },
  [ContractName.ProtocolId]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.DibsRewarder]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.MultiAccount]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
  [ContractName.TcPerpRewarder]: {
    [linea.id]: '0x0',
    [zircuit.id]: '0x0',
  },
}

export default CONTRACTS
