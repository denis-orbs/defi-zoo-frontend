/* eslint-disable unused-imports/no-unused-vars, no-shadow */
import { permit2Address } from '@orbs-network/liquidity-hub-sdk'
import { Address, zeroAddress } from 'viem'
import { linea, polygon, unichain, zircuit } from 'viem/chains'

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
  EarlyClaim = 'earlyClaim',
  OTokenFlashRedeemer = 'oTokenFlashRedeemer',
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
    [unichain.id]: zeroAddress,
    [injectiveEvmTestnet.id]: '0xcA11bde05977b3631167028862bE2a173976CA11',
  },
  [ContractName.SolidlyRouter]: {
    [linea.id]: '0x610D2f07b7EdC67565160F587F37636194C34E74',
    [zircuit.id]: '0xF163C8bE86FeE865D909CF2620a39f10000750Df',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x3104423870C008661aa137dE21db86Af3C51c5c9',
    [injectiveEvmTestnet.id]: '0x4069f8Ada1a4d3B705e6a82F9A3EB8624Cd4Cb1E',
  },
  [ContractName.Factory]: {
    [linea.id]: '0xBc7695Fd00E3b32D08124b7a4287493aEE99f9ee',
    [zircuit.id]: '0xDd018347C29a27088eb2d0BF0637d9A05b30666c',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x71235387c6fE012D999cC2fE17C6750F92B0358F',
    [injectiveEvmTestnet.id]: '0xE43EE1DFf10c718898fdC0b9bAb74cc6C434A38c',
  },
  // TODO: Check where these are used. We can remove since its defined above
  [ContractName.VENFT]: {
    [linea.id]: '0x8D95f56b0Bac46e8ac1d3A3F12FB1E5BC39b4c0c',
    [zircuit.id]: '0x652DD05bBD9c7FBF6faF3aE0fCa0F75a1cb233C8',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0xED2Da3D07E1dB61672cb6d74d9aA0bf4A89c8038',
    [injectiveEvmTestnet.id]: '0x3AeC8e6cae07D536b495Ad3Aaa82356612804408',
  },
  [ContractName.VEDistributer]: {
    [linea.id]: '0x2222C569387b2A98fE1A9350F2caCDe918910EE4',
    [zircuit.id]: '0xcc40c2359B62Ce6ae501176da3198A0Cd170c407',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x859Bc405264e1280E0299070Fc1D22Db96dFA7BE',
    [injectiveEvmTestnet.id]: '0x292Cf5dEfFFEE6A1CF28E610a2Cf8f1a922D95c0',
  },
  [ContractName.Voter]: {
    [linea.id]: '0x0B2c83B6e39E32f694a86633B4d1Fe69d13b63c5',
    [zircuit.id]: '0x426bD5345B024a7E70CdEc62886417Ec715e78B5',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x91Ce198D363328ae2F3C06581fb0fCd7ba2CFBC3',
    [injectiveEvmTestnet.id]: '0x50834cc1Cd6b42C87d358fd30b681F423C638012',
  },
  [ContractName.Minter]: {
    [linea.id]: '0x9030ae4D0997658de58D274f79d3074B1BeB19D4',
    [zircuit.id]: '0x4257EbC433872aFf46D9fc85920B6A373fc56B97',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0xa3be56ea49c721770a9a31e9d50989a8234be983',
    [injectiveEvmTestnet.id]: '0xB2a4882ADBa4e99B1f994abaCab7319acA39d3d1',
  },
  [ContractName.PairAPI]: {
    [linea.id]: '0x6c84329CC8c37376eb32db50a17F3bFc917c3665',
    [zircuit.id]: '0x0b4158e310AE236042203322f618Cde047289b3F',
    [polygon.id]: '0x857b8D61b7216E906E55bb5dca2A0b04F0485334',
    [unichain.id]: '0x9D61c9FA1264300B166d0122a0006377465Bc5cF',
    [injectiveEvmTestnet.id]: '0x7b8a1A199E1Ada9165CcF81F11Ed888f31cFC53c',
  },
  // TODO: Add pairApiSimple for linea & zircuit
  // PairAPISimple is the same as PairApi we can remove
  [ContractName.PairApiSimple]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [unichain.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.MerkleTreeKey]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x9E2b34DC0A40cF0c365deC917a67C4D48cfEcD34',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.AirdropClaim]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x2c61F1BE8D340EC6B9FF3F77D24DB7527A4aff5D',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.VENFTAPI]: {
    [linea.id]: '0x8297F18d1e55013620f46fDA07FF59f393796672',
    [zircuit.id]: '0x9D6676023e4566A5E600fCC998AF6c2439b95B03',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x6dCE7fA08404b2D5732603021b5A9B2787Eb00C5',
    [injectiveEvmTestnet.id]: '0xc66b8426A7D9AC8D26f4a0CAee3429aE9f22C057',
  },
  [ContractName.RewardsAPI]: {
    [linea.id]: '0x6DC1dff60096195c9d4c2B89C4Bd64C3644F8b41',
    [zircuit.id]: '0x361936e61585DeaE3D7888D1CAec0EfA6F80588a',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0xC9eb85533F2B94a88F6639759fFE3e4F52Bb5875',
    [injectiveEvmTestnet.id]: '0x5FC14c2AC06934F92991E596cAF9bC5c33DF56B9',
  },
  // Need to add contracts for linea not zircuit
  [ContractName.OpenOceanRouter]: {
    [linea.id]: '0x6352a56caadC4F1E25CD6c75970Fa768A3304e64',
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [unichain.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.OdosRouter]: {
    [linea.id]: '0x2d8879046f1559E53eb052E949e9544bCB72f414',
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x6409722F3a1C4486A3b1FE566cBDd5e9D946A1f3',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.KyberRouter]: {
    [linea.id]: '0x6131B5fae19EA4f9D964eAc0408E4408b66337b5',
    [zircuit.id]: zeroAddress,
    [polygon.id]: '0x6131B5fae19EA4f9D964eAc0408E4408b66337b5',
    [unichain.id]: '0x6131B5fae19EA4f9D964eAc0408E4408b66337b5',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  // END
  [ContractName.FusionRouter]: {
    [linea.id]: '0x3921e8cb45B17fC029A0a6dE958330ca4e583390',
    [zircuit.id]: '0xf7dBA3A7270E5f2133608a927260593d0F71ea12',
    [polygon.id]: zeroAddress,
    [unichain.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.FusionQuoter]: {
    [linea.id]: '0x851d97Fd7823E44193d227682e32234ef8CaC83e',
    [zircuit.id]: '0xAc817700aDf3D5CE136186C173C8E0B2bfF566C1',
    [polygon.id]: zeroAddress,
    [unichain.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.NonfungiblePositionManager]: {
    [linea.id]: '0x5D3D9E20ad27dd61182505230D1bD075bd249E4B',
    [zircuit.id]: '0x4AB74F39f260C31059F679A69F726C75cF3c2fea',
    [polygon.id]: zeroAddress,
    [unichain.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.GammaUniProxy]: {
    [linea.id]: '0xFc13Ebe7FEB9595D70195E9168aA7F3acE153621',
    [zircuit.id]: '0x41Be49Fb2eB229722E40626E2D92A490979c53D9',
    [polygon.id]: '0x0ddE95c42f4621080909492e679333eBd722C0b4',
    [unichain.id]: '0x3150278f7FDf95F4dD3fe2905925b98CAE62DE42',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.VaultDepositGuard]: {
    [linea.id]: '0x57C9d919AEA56171506cfb62B60ce76be0A079DF',
    [zircuit.id]: '0x259743Ff627313D55b6a15735bD40Aa9aC4D6aDE',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0xEb6EA277d7b0a876444dab30eEF0f154F406CfB4',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.VaultDeployer]: {
    [linea.id]: '0x75178e0a2829B73E3AE4C21eE64F4B684085392a',
    [zircuit.id]: '0x8fC4aFAA9B4C3cbE97F08e040e945411EFb18993',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0xf0d92E5F6Ccd4E095C4097c1635c7A75D7226114',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.PoolDeployer]: {
    [linea.id]: '0x9A89490F1056A7BC607EC53F93b921fE666A2C48',
    [zircuit.id]: '0xaCe08222DDC8e57a8c86c6229901405d4EEE6673',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0xF9fe90051FD5C50143fC8aC17d619B6049613444',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.SteerPeriphery]: {
    [linea.id]: '0x0C5c5BEB833fD382b04e039f151942DC3D9A60ce',
    [zircuit.id]: '0xd90c8970708ffdfc403bdb56636621e3e9cce921',
    [polygon.id]: zeroAddress,
    [unichain.id]: zeroAddress,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.PreMining]: {
    [linea.id]: '0xbf05db69176E47Bf89A6b19F7492d50751D20452',
    [zircuit.id]: '0x87063e4C7121f30658C82bc75f8bab5dF75760F9',
    [polygon.id]: '0xdEFEa90479b164E80F75a8c70C8f4cf87BAa067e',
    [unichain.id]: '0xCcccC16649EA1772c4F286ECEceDCcCd7A98dC29',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.LiquidityHubRouter]: {
    [linea.id]: permit2Address,
    [zircuit.id]: permit2Address,
    [polygon.id]: permit2Address,
    [unichain.id]: permit2Address,
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.Crowdsale]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [unichain.id]: '0xc0f97839871d0694824a69a5359ba0e1fa9502e3',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.PointsList]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: '0xFfd1A0EE83C2cCE900C1a3A163c778F7fdF77570',
    [unichain.id]: '0xFf2429729AEeEceAB5acE1c89527909e0AE56db3',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.GammaUniProxyV2]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: '0xFB5E0550ee7eE9a50e8318Be1442C1B6380bbC8b',
    [unichain.id]: '0x3150278f7FDf95F4dD3fe2905925b98CAE62DE42',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.OTokenFlashRedeemer]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x08FDBA4D8D2A39D4d2800Fb481242Ed69cA6160B',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  // Init Hashes
  // V2
  [ContractName.PoolInitCodeHash]: {
    [linea.id]: '0xc65e01e65f37c1ec2735556a24a9c10e4c33b2613ad486dd8209d465524bc3f4',
    [zircuit.id]: '0xc65e01e65f37c1ec2735556a24a9c10e4c33b2613ad486dd8209d465524bc3f4',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x77ea9d2be50eb3e82b62db928a1bcc573064dd2a14f5026847e755518c8659c9',
    [injectiveEvmTestnet.id]: '0x4ab476877684030784ca4979f0565ada4f739d078067b21eb41944d23bcce5f3',
  },
  // V3
  [ContractName.PairInitCodeHash]: {
    [linea.id]: '0xf40e8808230a29863f9f7f99beb90d28bca2c60094e78d93cca67f746dbfd142',
    [zircuit.id]: '0xf206c05263bc9c6e871952d25765d40c8f80f8b8b8e0336e5ea33068092eedc8',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x77ea9d2be50eb3e82b62db928a1bcc573064dd2a14f5026847e755518c8659c9',
    [injectiveEvmTestnet.id]: '0x4ab476877684030784ca4979f0565ada4f739d078067b21eb41944d23bcce5f3',
  },

  // Administrative Contracts
  [ContractName.BulkBribePlacer]: {
    [linea.id]: '0x3b84f5C8ebdB55218e68a9eA700124C42c633E49',
    [zircuit.id]: '0x6aDEB1c65CabcCFfd2A562dC9542a2D6FDD6E0d4',
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x44AB7fec4e179b8021524C9D40Acd71835F78bE6',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
  [ContractName.EarlyClaim]: {
    [linea.id]: zeroAddress,
    [zircuit.id]: zeroAddress,
    [polygon.id]: zeroAddress,
    [unichain.id]: '0x590D6A579798c44ED4754E0f158933376678F627',
    [injectiveEvmTestnet.id]: zeroAddress,
  },
}

export default CONTRACTS
