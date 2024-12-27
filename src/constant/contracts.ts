/* eslint-disable unused-imports/no-unused-vars, no-shadow */
import { Address } from 'viem'
import { bsc, linea, opBNB } from 'viem/chains'

import { SupportedChainsIds } from '@/constant'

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

const CONTRACTS: Record<ContractName, Record<SupportedChainsIds, Address>> = {
  [ContractName.ProtocolToken]: {
    [bsc.id]: '0xf4c8e32eadec4bfe97e0f595add0f4450a863a11',
    [opBNB.id]: '0x9d94a7ff461e83f161c8c040e78557e31d8cba72',
    [linea.id]: '0x1a51b19CE03dbE0Cb44C1528E34a7EDD7771E9Af',
  },
  [ContractName.WrappedNative]: {
    [bsc.id]: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
    [opBNB.id]: '0x4200000000000000000000000000000000000006',
    [linea.id]: '0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f',
  },
  [ContractName.Multicall]: {
    [bsc.id]: '0xfF6FD90A470Aaa0c1B8A54681746b07AcdFedc9B',
    [opBNB.id]: '0xD6f6e27e96535749587Ac77bfc83607A743e765f',
    [linea.id]: '0xcA11bde05977b3631167028862bE2a173976CA11',
  },
  [ContractName.SolidlyRouter]: {
    [bsc.id]: '0xd4ae6eca985340dd434d38f470accce4dc78d109',
    [opBNB.id]: '0x4E02acCD83C09EaF2ff4b8346ED6a33A7a369b47',
    [linea.id]: '0x1a51b19CE03dbE0Cb44C1528E34a7EDD7771E9Af',
  },
  [ContractName.Factory]: {
    [bsc.id]: '0xAFD89d21BdB66d00817d4153E055830B1c2B3970',
    [opBNB.id]: '0x0',
    [linea.id]: '0xBc7695Fd00E3b32D08124b7a4287493aEE99f9ee',
  },
  [ContractName.ProtocolNFT]: {
    [bsc.id]: '0x2Af749593978CB79Ed11B9959cD82FD128BA4f8d',
    [opBNB.id]: '0x2Af749593978CB79Ed11B9959cD82FD128BA4f8d',
    [linea.id]: '0x0',
  },

  [ContractName.VEToken]: {
    [bsc.id]: '0xfBBF371C9B0B994EebFcC977CEf603F7f31c070D',
    [opBNB.id]: '0x0',
    [linea.id]: '0x8D95f56b0Bac46e8ac1d3A3F12FB1E5BC39b4c0c',
  },
  [ContractName.VEDistributer]: {
    [bsc.id]: '0xA6e0e731Cb1E99AedE0f9C9128d04F948E18727D',
    [opBNB.id]: '0x0',
    [linea.id]: '0x2222C569387b2A98fE1A9350F2caCDe918910EE4',
  },
  [ContractName.Voter]: {
    [bsc.id]: '0x3A1D0952809F4948d15EBCe8d345962A282C4fCb',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0B2c83B6e39E32f694a86633B4d1Fe69d13b63c5',
  },
  [ContractName.Minter]: {
    [bsc.id]: '0x86069FEb223EE303085a1A505892c9D4BdBEE996',
    [opBNB.id]: '0x0',
    [linea.id]: '0x9030ae4D0997658de58D274f79d3074B1BeB19D4',
  },
  [ContractName.PairAPI]: {
    [bsc.id]: '0x53a67b6b57907aa1926e95b004578a9bacb72e15',
    [opBNB.id]: '0xCB78f8d9DFb78CD43Bd2dC9Ffe75E39fBE7F2820',
    [linea.id]: '0x6c84329CC8c37376eb32db50a17F3bFc917c3665',
  },
  [ContractName.VETokenAPI]: {
    [bsc.id]: '0xf13b61c40F7B2eEB43bFBb05c2a5c6867D99C84d',
    [opBNB.id]: '0x0',
    [linea.id]: '0x8297F18d1e55013620f46fDA07FF59f393796672',
  },
  [ContractName.RewardsAPI]: {
    [bsc.id]: '0xDb65C1C922632B8B62134d49785316818ade413c',
    [opBNB.id]: '0x0',
    [linea.id]: '0x6DC1dff60096195c9d4c2B89C4Bd64C3644F8b41',
  },
  [ContractName.Staking]: {
    [bsc.id]: '0xe58E64fb76e3C3246C34Ee596fB8Da300b5Adfbb',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.NFTStaking]: {
    [bsc.id]: '0x11746fd90091228a97974435d6bE5E10BDA92f7C',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.Royalty]: {
    [bsc.id]: '0xBB2caf56BF29379e329dFED453cbe60E4d913882',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.Dibs]: {
    [bsc.id]: '0x664cE330511653cB2744b8eD50DbA31C6c4C08ca',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.DibsLottery]: {
    [bsc.id]: '0x287ed50e4c158dac38e1b7e16c50cd1b2551a300',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.Muon]: {
    [bsc.id]: '0xBa079Ad36E48e75b8b37f17aF1Fc285bceB84391',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.OpenOcean]: {
    [bsc.id]: '0x6352a56caadc4f1e25cd6c75970fa768a3304e64',
    [opBNB.id]: '0x0',
    [linea.id]: '0x6352a56caadC4F1E25CD6c75970Fa768A3304e64',
  },
  [ContractName.Odos]: {
    [bsc.id]: '0x89b8AA89FDd0507a99d334CBe3C808fAFC7d850E',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.TCManager]: {
    [bsc.id]: '0x8D03FeBF03cD8E6F2388e587A6a1263360f639ec',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.TCPerpetualManager]: {
    [bsc.id]: '0xc90992b9aE19ec04b9AA9878A510c2ae3203aEe7',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.FusionRouter]: {
    [bsc.id]: '0x327Dd3208f0bCF590A66110aCB6e5e6941A4EfA0',
    [opBNB.id]: '0x9356934eb3fBAE6274Eae6EfC905B292F04f0122',
    [linea.id]: '0x3921e8cb45B17fC029A0a6dE958330ca4e583390',
  },
  [ContractName.FusionQuoter]: {
    [bsc.id]: '0xeA68020D6A9532EeC42D4dB0f92B83580c39b2cA',
    [opBNB.id]: '0xF15B76244C184b4CCD37F419e0F4591B3FAB9290',
    [linea.id]: '0x851d97Fd7823E44193d227682e32234ef8CaC83e',
  },
  [ContractName.NonfungiblePositionManager]: {
    [bsc.id]: '0xa51ADb08Cbe6Ae398046A23bec013979816B77Ab',
    [opBNB.id]: '0x8089ED19D7CE5132003B9b135Bb4d8c3F36e3168',
    [linea.id]: '0x5D3D9E20ad27dd61182505230D1bD075bd249E4B',
  },
  [ContractName.GammaUniProxy]: {
    [bsc.id]: '0xF75c017E3b023a593505e281b565ED35Cc120efa',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.VaultDepositGuard]: {
    [bsc.id]: '0xd9272a45BbF488816C6A5351894bCE7b04a66eE1',
    [opBNB.id]: '0x7C6389714719C68cAAc8Ae06baE6E878B3605f6D',
    [linea.id]: '0x57C9d919AEA56171506cfb62B60ce76be0A079DF',
  },
  [ContractName.VaultDeployer]: {
    [bsc.id]: '0x05cC3CA6E768a68A7f86b09e3ceE754437bd5f12',
    [opBNB.id]: '0xAAC397840fC57F6bE1e3d40496E0823Ff15e1C6D',
    [linea.id]: '0x75178e0a2829B73E3AE4C21eE64F4B684085392a',
  },
  [ContractName.ProtocolId]: {
    [bsc.id]: '0xd8cd3f2e2c97d85bcd5bd47ff3f67ed0060f5b14',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.DibsRewarder]: {
    [bsc.id]: '0x6e298908514c77c2dc1dc8faa150eef46ad7f03b',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.MultiAccount]: {
    [bsc.id]: '0x9a9f48888600fc9c05f11e03eab575ebb2fc2c8f',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
  [ContractName.TcPerpRewarder]: {
    [bsc.id]: '0xA2Bc09C290a260CDc6B63a5434ed81614A9624DE',
    [opBNB.id]: '0x0',
    [linea.id]: '0x0',
  },
}

export default CONTRACTS
