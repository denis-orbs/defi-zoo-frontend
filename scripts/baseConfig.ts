/* eslint-disable no-console */

export const deployment = {
  deployedContracts: {
    admin: {
      permissionsRegistry: {
        address: '0xF333d290263B3E57094Ad866D7ab6218358f194e',
        explorer: 'https://testnet.blockscout.injective.network/address/0xF333d290263B3E57094Ad866D7ab6218358f194e',
      },
      beaconFactoryAdmin: {
        address: '0xc43c89c3d8e0C96Db012776aB63659B9C634b973',
        explorer: 'https://testnet.blockscout.injective.network/address/0xc43c89c3d8e0C96Db012776aB63659B9C634b973',
      },
    },
    tokens: {
      protocolToken: {
        address: '0xeD0094eE59492cB08A5602Eb8275acb00FFb627d',
        explorer: 'https://testnet.blockscout.injective.network/address/0xeD0094eE59492cB08A5602Eb8275acb00FFb627d',
      },
      oToken: {
        address: '0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
        explorer: 'https://testnet.blockscout.injective.network/address/0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
      },
      bveProtocolToken: {
        address: '0x239a769681Aa0D14eF8349F999800E819dDBdA63',
        explorer: 'https://testnet.blockscout.injective.network/address/0x239a769681Aa0D14eF8349F999800E819dDBdA63',
      },
      optionsDeploymentOutput: {
        optionsTokenV3Address: {
          address: '0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
          explorer: 'https://testnet.blockscout.injective.network/address/0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
        },
        optionTokenTwap: {
          address: '0x4F25bD4011Aef2bC1240482e4203B9C2e1617d90',
          explorer: 'https://testnet.blockscout.injective.network/address/0x4F25bD4011Aef2bC1240482e4203B9C2e1617d90',
        },
        feeDistributor: {
          address: '0xeDB3193A6Da767883E861841F51A57d626029BCD',
          explorer: 'https://testnet.blockscout.injective.network/address/0xeDB3193A6Da767883E861841F51A57d626029BCD',
        },
      },
      configWeth: {
        address: '0x5Ae9B425f58B78e0d5e7e5a7A75c5f5B45d143B7',
        explorer: 'https://testnet.blockscout.injective.network/address/0x5Ae9B425f58B78e0d5e7e5a7A75c5f5B45d143B7',
      },
      rewardTokensWhitelisted: {
        weth: {
          address: '0x5Ae9B425f58B78e0d5e7e5a7A75c5f5B45d143B7',
          explorer: 'https://testnet.blockscout.injective.network/address/0x5Ae9B425f58B78e0d5e7e5a7A75c5f5B45d143B7',
        },
        usdc: {
          address: '0x1d4403F5Ac128dAF548C5ba707D1047b475fDAd2',
          explorer: 'https://testnet.blockscout.injective.network/address/0x1d4403F5Ac128dAF548C5ba707D1047b475fDAd2',
        },
        usde: null,
        usdt: {
          address: '0xE83c1acd1c9cc3780D0a560E36DCCAA236B86412',
          explorer: 'https://testnet.blockscout.injective.network/address/0xE83c1acd1c9cc3780D0a560E36DCCAA236B86412',
        },
        wbtc: {
          address: '0x2933E59C3BC8defC709BC3995C4887D0f1083483',
          explorer: 'https://testnet.blockscout.injective.network/address/0x2933E59C3BC8defC709BC3995C4887D0f1083483',
        },
      },
    },
    voting: {
      veToken: {
        address: '0x3AeC8e6cae07D536b495Ad3Aaa82356612804408',
        explorer: 'https://testnet.blockscout.injective.network/address/0x3AeC8e6cae07D536b495Ad3Aaa82356612804408',
      },
      veTokenImplementation: {
        address: '0xd83FF1b75566973A661e7167eeEf9D1b9ad3Fd4c',
        explorer: 'https://testnet.blockscout.injective.network/address/0xd83FF1b75566973A661e7167eeEf9D1b9ad3Fd4c',
      },
      veArtProxy: {
        address: '0xD796711c63E4249c7B9932cbeC72a47c40371693',
        explorer: 'https://testnet.blockscout.injective.network/address/0xD796711c63E4249c7B9932cbeC72a47c40371693',
      },
      voterV5: {
        address: '0x50834cc1Cd6b42C87d358fd30b681F423C638012',
        explorer: 'https://testnet.blockscout.injective.network/address/0x50834cc1Cd6b42C87d358fd30b681F423C638012',
      },
      voterV5_implementation: {
        address: '0xAcBB0c321D0A8a31D886BBEd1De39FE4f3c5D513',
        explorer: 'https://testnet.blockscout.injective.network/address/0xAcBB0c321D0A8a31D886BBEd1De39FE4f3c5D513',
      },
      voterV5_GaugeLogic: {
        address: '0x48F45691b60Dd13C7De0f75B4210068dD9FAa075',
        explorer: 'https://testnet.blockscout.injective.network/address/0x48F45691b60Dd13C7De0f75B4210068dD9FAa075',
      },
    },
    factories: {
      bribeFactoryV4: {
        address: '0xcD71f772d1c66e660D3dEF9F13772b9291D7efeA',
        explorer: 'https://testnet.blockscout.injective.network/address/0xcD71f772d1c66e660D3dEF9F13772b9291D7efeA',
      },
      gaugeFactoryV2: {
        address: '0x0e889119c68D86E3Efd9Ab8731C0b952752b9Ad6',
        explorer: 'https://testnet.blockscout.injective.network/address/0x0e889119c68D86E3Efd9Ab8731C0b952752b9Ad6',
      },
      gaugeFactoryV2_Cl: {
        address: '0x72F6F8140bEdf76e021b63726b97fE59Fb8F765E',
        explorer: 'https://testnet.blockscout.injective.network/address/0x72F6F8140bEdf76e021b63726b97fE59Fb8F765E',
      },
    },
    rewards: {
      minterV2: {
        address: '0xB2a4882ADBa4e99B1f994abaCab7319acA39d3d1',
        explorer: 'https://testnet.blockscout.injective.network/address/0xB2a4882ADBa4e99B1f994abaCab7319acA39d3d1',
      },
      RewardsDistributor: {
        address: '0x292Cf5dEfFFEE6A1CF28E610a2Cf8f1a922D95c0',
        explorer: 'https://testnet.blockscout.injective.network/address/0x292Cf5dEfFFEE6A1CF28E610a2Cf8f1a922D95c0',
      },
      distributeFees: {
        address: '0x5637b350eBFCDCa30FD628208Ad2980bEC018A5E',
        explorer: 'https://testnet.blockscout.injective.network/address/0x5637b350eBFCDCa30FD628208Ad2980bEC018A5E',
      },
      epochController: {
        address: '0xf7bbE6f01D1436Bc7aCd7792210529C0a152C613',
        explorer: 'https://testnet.blockscout.injective.network/address/0xf7bbE6f01D1436Bc7aCd7792210529C0a152C613',
      },
    },
    lens: {
      rewardApiV2: {
        address: '0x5FC14c2AC06934F92991E596cAF9bC5c33DF56B9',
        explorer: 'https://testnet.blockscout.injective.network/address/0x5FC14c2AC06934F92991E596cAF9bC5c33DF56B9',
      },
      pairApi: {
        address: '0x7b8a1A199E1Ada9165CcF81F11Ed888f31cFC53c',
        explorer: 'https://testnet.blockscout.injective.network/address/0x7b8a1A199E1Ada9165CcF81F11Ed888f31cFC53c',
      },
      veNFTApiV2: {
        address: '0xc66b8426A7D9AC8D26f4a0CAee3429aE9f22C057',
        explorer: 'https://testnet.blockscout.injective.network/address/0xc66b8426A7D9AC8D26f4a0CAee3429aE9f22C057',
      },
      tradeHelper: {
        address: '0x5661f4344a3c21E1E13Cde709697Cb522403Be95',
        explorer: 'https://testnet.blockscout.injective.network/address/0x5661f4344a3c21E1E13Cde709697Cb522403Be95',
      },
    },
  },
  deployConfig: {
    multisigAccounts: {
      secureAdminSafe_Omni: {
        address: '0x9DB42D3BDA1525963db3B2372C4DAABaf0491A53',
        explorer: 'https://testnet.blockscout.injective.network/address/0x9DB42D3BDA1525963db3B2372C4DAABaf0491A53',
      },
      generalAdminSafe_Omni: {
        address: '0x77E98434541711388fd9F92FA378dB98b93C3f45',
        explorer: 'https://testnet.blockscout.injective.network/address/0x77E98434541711388fd9F92FA378dB98b93C3f45',
      },
      insecureAdminSafe_Omni: {
        address: '0x410303943dc392631FB202F429C363DeA1FEb2E2',
        explorer: 'https://testnet.blockscout.injective.network/address/0x410303943dc392631FB202F429C363DeA1FEb2E2',
      },
      treasurySafe_Omni: {
        address: '0xDb73ba19F072D0Fbc865781Ba468A9F8B77aD2C4',
        explorer: 'https://testnet.blockscout.injective.network/address/0xDb73ba19F072D0Fbc865781Ba468A9F8B77aD2C4',
      },
      secureAdminSafe_SingleChain_DEPRECATED: null,
    },
    adminAddress: {
      address: '0x6c9925770C023478B4dA5723071076F76eEADaAA',
      explorer: 'https://testnet.blockscout.injective.network/address/0x6c9925770C023478B4dA5723071076F76eEADaAA',
    },
    proxyAdminOwner: null,
    generalAdminSafe: null,
    treasuryAddress: {
      address: '0x6c9925770C023478B4dA5723071076F76eEADaAA',
      explorer: 'https://testnet.blockscout.injective.network/address/0x6c9925770C023478B4dA5723071076F76eEADaAA',
    },
    gammaFeeRecipient: {
      address: '0x6c9925770C023478B4dA5723071076F76eEADaAA',
      explorer: 'https://testnet.blockscout.injective.network/address/0x6c9925770C023478B4dA5723071076F76eEADaAA',
    },
    automationController: {
      address: '0x6c9925770C023478B4dA5723071076F76eEADaAA',
      explorer: 'https://testnet.blockscout.injective.network/address/0x6c9925770C023478B4dA5723071076F76eEADaAA',
    },
    pairFactoryAddress: {
      address: '0xE43EE1DFf10c718898fdC0b9bAb74cc6C434A38c',
      explorer: 'https://testnet.blockscout.injective.network/address/0xE43EE1DFf10c718898fdC0b9bAb74cc6C434A38c',
    },
    routerV2Address: {
      address: '0x4069f8Ada1a4d3B705e6a82F9A3EB8624Cd4Cb1E',
      explorer: 'https://testnet.blockscout.injective.network/address/0x4069f8Ada1a4d3B705e6a82F9A3EB8624Cd4Cb1E',
    },
    initGauges: false,
    protocolTokenConfig: {
      name: 'Pumex',
      symbol: 'PMX',
    },
    veTokenConfig: {
      name: 'Voting Escrow Pumex',
      symbol: 'vePMX',
      version: '1',
    },
    algebraV1Factory: {
      address: '0x6c9925770C023478B4dA5723071076F76eEADaAA',
      explorer: 'https://testnet.blockscout.injective.network/address/0x6c9925770C023478B4dA5723071076F76eEADaAA',
    },
    algebraSwapRouter: null,
    uniswapV3Factory: null,
    uniswapV3SwapRouter: null,
    optionTokenConfig: {
      skipOptionsToken: false,
      optionsTokenName: 'Option to buy PMX w/ USDC',
      optionsTokenSymbol: 'oPMX',
      optionsDiscount: 50,
      dexType: 'Solidly',
      optionsPaymentToken: {
        address: '0x1d4403F5Ac128dAF548C5ba707D1047b475fDAd2',
        explorer: 'https://testnet.blockscout.injective.network/address/0x1d4403F5Ac128dAF548C5ba707D1047b475fDAd2',
      },
    },
    gammaOwner: null,
    ichiOwner: null,
    ichiFactory: null,
    contractOverrides: {
      earlyProtocolToken: null,
      proxyAdminAddress: {
        address: '0x9f21e6BfE2545ad9B1eB92fA6f77b10a223a45d9',
        explorer: 'https://testnet.blockscout.injective.network/address/0x9f21e6BfE2545ad9B1eB92fA6f77b10a223a45d9',
      },
      beaconFactoryAdminAddress: {
        address: '0xc43c89c3d8e0C96Db012776aB63659B9C634b973',
        explorer: 'https://testnet.blockscout.injective.network/address/0xc43c89c3d8e0C96Db012776aB63659B9C634b973',
      },
      permissionRegistryAddress: {
        address: '0xF333d290263B3E57094Ad866D7ab6218358f194e',
        explorer: 'https://testnet.blockscout.injective.network/address/0xF333d290263B3E57094Ad866D7ab6218358f194e',
      },
      timelock6hrAddress: {
        address: '0x4A6D30717bf01E5CBb2BaE3BFdb5D693D894aC53',
        explorer: 'https://testnet.blockscout.injective.network/address/0x4A6D30717bf01E5CBb2BaE3BFdb5D693D894aC53',
      },
      timelock24hrAddress: {
        address: '0x4AC9536df526c4E5351a27cE7572886DCaE2513f',
        explorer: 'https://testnet.blockscout.injective.network/address/0x4AC9536df526c4E5351a27cE7572886DCaE2513f',
      },
      timelock72hrAddress: {
        address: '0x0E17A5E6559E94e7DFa84E73F86F0B01F40Fc819',
        explorer: 'https://testnet.blockscout.injective.network/address/0x0E17A5E6559E94e7DFa84E73F86F0B01F40Fc819',
      },
      protocolTokenAddress: null,
      veTokenAddress: null,
      voter: null,
      minterAddress: null,
      optionsTokenAddress: null,
      bveOptionTokenAddress: null,
      algebraV1TwapAddress: null,
      feeDistributorAddress: null,
    },
    whitelist: [],
    whitelistKeys: [],
    whitelistedTokenAddresses: {
      weth: {
        address: '0x5Ae9B425f58B78e0d5e7e5a7A75c5f5B45d143B7',
        explorer: 'https://testnet.blockscout.injective.network/address/0x5Ae9B425f58B78e0d5e7e5a7A75c5f5B45d143B7',
      },
      usdc: {
        address: '0x1d4403F5Ac128dAF548C5ba707D1047b475fDAd2',
        explorer: 'https://testnet.blockscout.injective.network/address/0x1d4403F5Ac128dAF548C5ba707D1047b475fDAd2',
      },
      usde: null,
      usdt: {
        address: '0xE83c1acd1c9cc3780D0a560E36DCCAA236B86412',
        explorer: 'https://testnet.blockscout.injective.network/address/0xE83c1acd1c9cc3780D0a560E36DCCAA236B86412',
      },
      wbtc: {
        address: '0x2933E59C3BC8defC709BC3995C4887D0f1083483',
        explorer: 'https://testnet.blockscout.injective.network/address/0x2933E59C3BC8defC709BC3995C4887D0f1083483',
      },
    },
  },
  NEXT_ACTIONS: [
    {
      contract: 'minter',
      address: {
        address: '0xB2a4882ADBa4e99B1f994abaCab7319acA39d3d1',
        explorer: 'https://testnet.blockscout.injective.network/address/0xB2a4882ADBa4e99B1f994abaCab7319acA39d3d1',
      },
      action: 'Initialize Minter 0xB2a4882ADBa4e99B1f994abaCab7319acA39d3d1',
    },
    {
      contract: 'Solidly V2 Pair',
      address: {
        address: '0x09063a91893A7D6D9ae93c39334A98bD59E45Be5',
        explorer: 'https://testnet.blockscout.injective.network/address/0x09063a91893A7D6D9ae93c39334A98bD59E45Be5',
      },
      action:
        'Be sure to add liquidity for underlyingToken 0xeD0094eE59492cB08A5602Eb8275acb00FFb627d and paymentToken 0x1d4403F5Ac128dAF548C5ba707D1047b475fDAd2',
    },
    {
      contract: 'SolidlyTwap Pair',
      address: {
        address: '0x09063a91893A7D6D9ae93c39334A98bD59E45Be5',
        explorer: 'https://testnet.blockscout.injective.network/address/0x09063a91893A7D6D9ae93c39334A98bD59E45Be5',
      },
      action:
        'Be sure to add liquidity for underlyingToken 0xeD0094eE59492cB08A5602Eb8275acb00FFb627d and paymentToken 0x1d4403F5Ac128dAF548C5ba707D1047b475fDAd2',
    },
    {
      contract: 'OptionTokenV3',
      address: {
        address: '0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
        explorer: 'https://testnet.blockscout.injective.network/address/0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
      },
      action:
        'Revoke deployer 0x6c9925770C023478B4dA5723071076F76eEADaAA DEFAULT_ADMIN_ROLE from admin 0x6c9925770C023478B4dA5723071076F76eEADaAA',
    },
    {
      contract: 'OptionTokenV3',
      address: {
        address: '0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
        explorer: 'https://testnet.blockscout.injective.network/address/0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
      },
      action:
        'Revoke deployer 0x6c9925770C023478B4dA5723071076F76eEADaAA ADMIN_ROLE from admin 0x6c9925770C023478B4dA5723071076F76eEADaAA',
    },
    {
      contract: 'OptionTokenV3',
      address: {
        address: '0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
        explorer: 'https://testnet.blockscout.injective.network/address/0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
      },
      action:
        'Revoke deployer 0x6c9925770C023478B4dA5723071076F76eEADaAA PAUSER_ROLE from admin 0x6c9925770C023478B4dA5723071076F76eEADaAA',
    },
    {
      contract: 'gaugeFactory',
      address: {
        address: '0x0e889119c68D86E3Efd9Ab8731C0b952752b9Ad6',
        explorer: 'https://testnet.blockscout.injective.network/address/0x0e889119c68D86E3Efd9Ab8731C0b952752b9Ad6',
      },
      action: 'Accept ownership from adminAddress 0x6c9925770C023478B4dA5723071076F76eEADaAA',
    },
    {
      contract: 'gaugeFactoryCl',
      address: {
        address: '0x72F6F8140bEdf76e021b63726b97fE59Fb8F765E',
        explorer: 'https://testnet.blockscout.injective.network/address/0x72F6F8140bEdf76e021b63726b97fE59Fb8F765E',
      },
      action: 'Accept ownership from adminAddress 0x6c9925770C023478B4dA5723071076F76eEADaAA',
    },
    {
      contract: 'voterV5',
      address: {
        address: '0x50834cc1Cd6b42C87d358fd30b681F423C638012',
        explorer: 'https://testnet.blockscout.injective.network/address/0x50834cc1Cd6b42C87d358fd30b681F423C638012',
      },
      action: 'Transfer rights away from deployer',
    },
    {
      contract: 'permissionsRegistry',
      address: {
        address: '0xF333d290263B3E57094Ad866D7ab6218358f194e',
        explorer: 'https://testnet.blockscout.injective.network/address/0xF333d290263B3E57094Ad866D7ab6218358f194e',
      },
      action: 'Transfer rights away from deployer',
    },
    {
      contract: 'optionTokenTwap',
      address: {
        address: '0x4F25bD4011Aef2bC1240482e4203B9C2e1617d90',
        explorer: 'https://testnet.blockscout.injective.network/address/0x4F25bD4011Aef2bC1240482e4203B9C2e1617d90',
      },
      action: 'Check that the pool has liquidity and the TWAP is returning the proper values',
    },
    {
      contract: 'Options Token',
      address: {
        address: '0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
        explorer: 'https://testnet.blockscout.injective.network/address/0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
      },
      action: 'Create and set PMX/USDC Gauge',
    },
    {
      contract: 'minter',
      address: {
        address: '0xB2a4882ADBa4e99B1f994abaCab7319acA39d3d1',
        explorer: 'https://testnet.blockscout.injective.network/address/0xB2a4882ADBa4e99B1f994abaCab7319acA39d3d1',
      },
      action: 'Transfer rights away from deployer',
    },
    {
      contract: 'permissionsRegistry',
      address: {
        address: '0xF333d290263B3E57094Ad866D7ab6218358f194e',
        explorer: 'https://testnet.blockscout.injective.network/address/0xF333d290263B3E57094Ad866D7ab6218358f194e',
      },
      action: 'removeRoleFrom deployer 0x6c9925770C023478B4dA5723071076F76eEADaAA to GAUGE_ADMIN',
    },
  ],
}
