/* eslint-disable unused-imports/no-unused-vars, no-shadow */
import { permit2Address } from '@orbs-network/liquidity-hub-sdk'
import { Address, zeroAddress } from 'viem'
import { linea, polygon, zircuit } from 'viem/chains'

import { injectiveEvmTestnet, SupportedChainIds } from './chains'
import { PROTOCOL_BRIBE_TOKEN, PROTOCOL_OPTIONS_TOKEN, PROTOCOL_TOKEN, WRAPPED_NATIVE } from './tokens'
import { createChainAddressMap } from './utils'

export enum ContractName {
  ProtocolToken = 'protocolToken',
  WrappedNative = 'wrappedNative',
  Multicall = 'multicall',
  SolidlyRouter = 'solidlyRouter',
  Factory = 'factory',
  VENFT = 'veNFT',
  VEDistributer = 'veDistributor',
  OptionsToken = 'optionsToken',
  BribeVoteEscrowToken = 'bribeVoteEscrowToken',
  Voter = 'voter',
  Minter = 'minter',
  PairAPI = 'pairAPI',
  PairApiSimple = 'pairApiSimple',
  VENFTAPI = 'veNFTAPI',
  RewardsAPI = 'rewardsAPI',
  MerkleTreeKey = 'merkleTreeKey',
  AirdropClaim = 'airdropClaim',
  OpenOceanRouter = 'openOceanRouter',
  OdosRouter = 'odosRouter',
  KyberRouter = 'kyberRouter',
  FusionRouter = 'fusionRouter',
  FusionQuoter = 'fusionQuoter',
  NonfungiblePositionManager = 'nonfungiblePositionManager',
  GammaUniProxy = 'gammaUniProxy',
  GammaUniProxyV2 = 'gammaUniProxyV2',
  VaultDepositGuard = 'vaultDepositGuard',
  SteerPeriphery = 'steerPeriphery',
  VaultDeployer = 'vaultDeployer',
  PoolDeployer = 'poolDeployer',
  BulkBribePlacer = 'bulkBribePlacer',
  PreMining = 'preMining',
  LiquidityHubRouter = 'liquidityHubRouter',
  Crowdsale = 'crowdsale',
  PointsList = 'pointsList',
  // Not a contract but important for each franchise
  // Fusion
  PoolInitCodeHash = 'poolInitCodeHash',
  // V1
  PairInitCodeHash = 'pairInitCodeHash',
}

// oLYNX
// bveLYNX

const CONTRACTS: Record<ContractName, Record<SupportedChainIds, Address>> = {
  [ContractName.ProtocolToken]: createChainAddressMap(PROTOCOL_TOKEN),
  [ContractName.OptionsToken]: createChainAddressMap(PROTOCOL_OPTIONS_TOKEN),
  [ContractName.BribeVoteEscrowToken]: createChainAddressMap(PROTOCOL_BRIBE_TOKEN),
  [ContractName.WrappedNative]: createChainAddressMap(WRAPPED_NATIVE),
  [ContractName.Multicall]: {
    [linea.id]: '0xcA11bde05977b3631167028862bE2a173976CA11',
    [zircuit.id]: '0xcA11bde05977b3631167028862bE2a173976CA11',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0xcA11bde05977b3631167028862bE2a173976CA11',
  },
  [ContractName.SolidlyRouter]: {
    [linea.id]: '0x610D2f07b7EdC67565160F587F37636194C34E74',
    [zircuit.id]: '0xF163C8bE86FeE865D909CF2620a39f10000750Df',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0x68d66ed4A75B918c55b27FFa8fF712A6728C9D28',
  },
  [ContractName.Factory]: {
    [linea.id]: '0xBc7695Fd00E3b32D08124b7a4287493aEE99f9ee',
    [zircuit.id]: '0xDd018347C29a27088eb2d0BF0637d9A05b30666c',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0x9576C7854fE7D4503361B4FFa68f042a37d077D7',
  },
  // TODO: Check where these are used. We can remove since its defined above
  [ContractName.VENFT]: {
    [linea.id]: '0x8D95f56b0Bac46e8ac1d3A3F12FB1E5BC39b4c0c',
    [zircuit.id]: '0x652DD05bBD9c7FBF6faF3aE0fCa0F75a1cb233C8',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0xf83748a48d5B70EACe407383592073D1AaC5E5EC',
  },
  [ContractName.VEDistributer]: {
    [linea.id]: '0x2222C569387b2A98fE1A9350F2caCDe918910EE4',
    [zircuit.id]: '0xcc40c2359B62Ce6ae501176da3198A0Cd170c407',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0xB8F177E121BaD70b32e43733F0B9b3862B9935C7',
  },
  [ContractName.Voter]: {
    [linea.id]: '0x0B2c83B6e39E32f694a86633B4d1Fe69d13b63c5',
    [zircuit.id]: '0x426bD5345B024a7E70CdEc62886417Ec715e78B5',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0x0CC98f44e3Bc86c18360C0758bf3b3c884EfBA2f',
  },
  [ContractName.Minter]: {
    [linea.id]: '0x9030ae4D0997658de58D274f79d3074B1BeB19D4',
    [zircuit.id]: '0x4257EbC433872aFf46D9fc85920B6A373fc56B97',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0x4D9AEBe480333cFA40ef1BB8590f3E6f1Fcd6d25',
  },
  [ContractName.PairAPI]: {
    [linea.id]: '0x6c84329CC8c37376eb32db50a17F3bFc917c3665',
    [zircuit.id]: '0x0b4158e310AE236042203322f618Cde047289b3F',
    [polygon.id]: '0x857b8D61b7216E906E55bb5dca2A0b04F0485334',
    [injectiveEvmTestnet.id]: '0x614Ce1dcf302419906d75755720dB833E23e507c',
  },
  // TODO: Add pairApiSimple for linea & zircuit
  // PairAPISimple is the same as PairApi we can remove
  [ContractName.PairApiSimple]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.MerkleTreeKey]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.AirdropClaim]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.VENFTAPI]: {
    [linea.id]: '0x8297F18d1e55013620f46fDA07FF59f393796672',
    [zircuit.id]: '0x9D6676023e4566A5E600fCC998AF6c2439b95B03',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0x510B9d0E74480aF149737482884b4aAa82C1A714',
  },
  [ContractName.RewardsAPI]: {
    [linea.id]: '0x6DC1dff60096195c9d4c2B89C4Bd64C3644F8b41',
    [zircuit.id]: '0x361936e61585DeaE3D7888D1CAec0EfA6F80588a',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0x7Cf8ea4113aedDeD8B6A42612a5A057a40A4A45A',
  },
  // Need to add contracts for linea not zircuit
  [ContractName.OpenOceanRouter]: {
    [linea.id]: '0x6352a56caadC4F1E25CD6c75970Fa768A3304e64',
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.OdosRouter]: {
    [linea.id]: '0x2d8879046f1559E53eb052E949e9544bCB72f414',
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.KyberRouter]: {
    [linea.id]: '0x6131B5fae19EA4f9D964eAc0408E4408b66337b5',
    [zircuit.id]: zeroAddress,
    [polygon.id]: '0x6131B5fae19EA4f9D964eAc0408E4408b66337b5',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  // END
  [ContractName.FusionRouter]: {
    [linea.id]: '0x3921e8cb45B17fC029A0a6dE958330ca4e583390',
    [zircuit.id]: '0xf7dBA3A7270E5f2133608a927260593d0F71ea12',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.FusionQuoter]: {
    [linea.id]: '0x851d97Fd7823E44193d227682e32234ef8CaC83e',
    [zircuit.id]: '0xAc817700aDf3D5CE136186C173C8E0B2bfF566C1',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.NonfungiblePositionManager]: {
    [linea.id]: '0x5D3D9E20ad27dd61182505230D1bD075bd249E4B',
    [zircuit.id]: '0x4AB74F39f260C31059F679A69F726C75cF3c2fea',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.GammaUniProxy]: {
    [linea.id]: '0xFc13Ebe7FEB9595D70195E9168aA7F3acE153621',
    [zircuit.id]: '0x41Be49Fb2eB229722E40626E2D92A490979c53D9',
    [polygon.id]: '0x0ddE95c42f4621080909492e679333eBd722C0b4',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.VaultDepositGuard]: {
    [linea.id]: '0x57C9d919AEA56171506cfb62B60ce76be0A079DF',
    [zircuit.id]: '0x259743Ff627313D55b6a15735bD40Aa9aC4D6aDE',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.VaultDeployer]: {
    [linea.id]: '0x75178e0a2829B73E3AE4C21eE64F4B684085392a',
    [zircuit.id]: '0x8fC4aFAA9B4C3cbE97F08e040e945411EFb18993',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.PoolDeployer]: {
    [linea.id]: '0x9A89490F1056A7BC607EC53F93b921fE666A2C48',
    [zircuit.id]: '0xaCe08222DDC8e57a8c86c6229901405d4EEE6673',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.SteerPeriphery]: {
    [linea.id]: '0x0C5c5BEB833fD382b04e039f151942DC3D9A60ce',
    [zircuit.id]: '0x259743Ff627313D55b6a15735bD40Aa9aC4D6aDE',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.PreMining]: {
    [linea.id]: '0xbf05db69176E47Bf89A6b19F7492d50751D20452',
    [zircuit.id]: '0x87063e4C7121f30658C82bc75f8bab5dF75760F9',
    [polygon.id]: '0xdEFEa90479b164E80F75a8c70C8f4cf87BAa067e',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.LiquidityHubRouter]: {
    [linea.id]: permit2Address,
    [zircuit.id]: permit2Address,
    [polygon.id]: permit2Address,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.Crowdsale]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: '0x7e4FE4D163C78B9948DFA0976e131556FFDb16D8',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.PointsList]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: '0xFfd1A0EE83C2cCE900C1a3A163c778F7fdF77570',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.GammaUniProxyV2]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: '0xFB5E0550ee7eE9a50e8318Be1442C1B6380bbC8b',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  // Init Hashes
  // V2
  [ContractName.PoolInitCodeHash]: {
    [linea.id]: '0xc65e01e65f37c1ec2735556a24a9c10e4c33b2613ad486dd8209d465524bc3f4',
    [zircuit.id]: '0xc65e01e65f37c1ec2735556a24a9c10e4c33b2613ad486dd8209d465524bc3f4',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0x4ab476877684030784ca4979f0565ada4f739d078067b21eb41944d23bcce5f3',
  },
  // V3
  [ContractName.PairInitCodeHash]: {
    [linea.id]: '0xf40e8808230a29863f9f7f99beb90d28bca2c60094e78d93cca67f746dbfd142',
    [zircuit.id]: '0xf206c05263bc9c6e871952d25765d40c8f80f8b8b8e0336e5ea33068092eedc8',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0x4ab476877684030784ca4979f0565ada4f739d078067b21eb41944d23bcce5f3',
  },

  // Administrative Contracts
  [ContractName.BulkBribePlacer]: {
    [linea.id]: '0x3b84f5C8ebdB55218e68a9eA700124C42c633E49',
    [zircuit.id]: '0x6aDEB1c65CabcCFfd2A562dC9542a2D6FDD6E0d4',
    [polygon.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
}

export default CONTRACTS
