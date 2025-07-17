#!/usr/bin/env ts-node
/* eslint-disable no-console */

import { execSync } from 'node:child_process'
import path from 'node:path'
import prompts from 'prompts'
import { ObjectLiteralExpression, Project, QuoteKind, SyntaxKind } from 'ts-morph'
import * as viemChains from 'viem/chains'

const CHAINS_FILE = path.join(__dirname, '..', 'src/config/chains.ts')
const CONTRACTS_FILE = path.join(__dirname, '..', 'src/config/contracts.ts')
const TOKENS_FILE = path.join(__dirname, '..', 'src/config/tokens.ts')
const CONTENT_FILE = path.join(__dirname, '..', 'src/config/content.ts')
const COLORS_FILE = path.join(__dirname, '..', 'src/config/colors.ts')
const FEATURE_FLAG_FILE = path.join(__dirname, '..', 'src/config/featureFlag.ts')
const SERVICE_URLS_FILE = path.join(__dirname, '..', 'src/config/serviceUrls.ts')

function lookupViemChain(opts: { chainId?: number; name?: string }) {
  const entries = Object.entries(viemChains).filter(([, c]: any) => c && typeof c === 'object' && 'id' in c) as [
    string,
    { id: number; name: string },
  ][]

  if (opts.chainId !== undefined) {
    return entries.find(([, c]) => c.id === opts.chainId) ?? null
  }
  if (opts.name) {
    const needle = opts.name.toLowerCase()
    return entries.find(([key, c]) => key.toLowerCase() === needle || c.name.toLowerCase() === needle) ?? null
  }
  return null
}

async function updateChains(project, chainAlias, exportedName, chainId, newReadableName) {
  const source = project.addSourceFileAtPath(CHAINS_FILE)

  const viemImport = source.getImportDeclaration(i => i.getModuleSpecifierValue() === 'viem/chains')
  const supportedArr = source
    .getVariableDeclaration('SUPPORTED_CHAINS')!
    .getInitializerIfKindOrThrow(SyntaxKind.ArrayLiteralExpression)

  const alreadyPresent = source
    .getVariableDeclarations()
    .some(v => v.getInitializer()?.getText().includes(`[${chainAlias}.id]`))

  if (!alreadyPresent) {
    if (exportedName) {
      if (!viemImport?.getNamedImports().some(i => i.getName() === exportedName)) {
        viemImport?.addNamedImport(exportedName)
      }
      supportedArr.addElement(exportedName)
    } else {
      const localConst = chainAlias
      source.insertStatements(
        (viemImport ?? source).getChildIndex() + 1,
        `export const ${localConst} = defineChain({
          id: ${chainId},
          name: '${newReadableName}',
  nativeCurrency: { decimals: 18, name: '', symbol: '' },
  rpcUrls: { default: { http: [''] } },
  blockExplorers: { default: { name: '', url: '' } },
  contracts: { multicall3: { address: '0x', blockCreated: 0 } },
})`,
      )
      supportedArr.addElement(localConst)
    }

    ;['CHAIN_CLAIM_GAS', 'CHAIN_POOL_LIMIT_THRESHOLD', 'V1_MULTI_CHAIN_START_TIME'].forEach(varName => {
      // prettier-ignore
      const rec = source.getVariableDeclaration(varName)!
      const txt = rec.getInitializerOrThrow().getText()
      if (!txt.includes(`[${chainAlias}.id]`)) {
        rec.setInitializer(
          txt.replace(/}\s*$/, `  [${chainAlias}.id]: ${varName === 'V1_MULTI_CHAIN_START_TIME' ? 0 : "''"},\n}`),
        )
      }
    })
  } else {
    console.log('ℹ️  That network was already configured in chains.ts')
  }

  await project.save()

  console.log('✅ Configuration updated successfully')
}

async function updatedContracts(project, chainAlias, exportedName) {
  const source = project.addSourceFileAtPath(CONTRACTS_FILE)
  const contractsDecl = source.getVariableDeclaration('CONTRACTS')
  const zeroImport = source.getImportDeclaration(i => i.getModuleSpecifierValue() === 'viem')
  if (!zeroImport?.getNamedImports().some(n => n.getName() === 'zeroAddress')) {
    if (zeroImport) {
      zeroImport.addNamedImport('zeroAddress')
    } else {
      source.addImportDeclaration({
        moduleSpecifier: 'viem',
        namedImports: ['zeroAddress'],
      })
    }
  }
  const viemImport = source.getImportDeclaration(i => i.getModuleSpecifierValue() === 'viem/chains')
  if (!viemImport?.getNamedImports().some(i => i.getName() === exportedName)) {
    viemImport?.addNamedImport(exportedName)
  }
  const obj = contractsDecl.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression)

  obj.getProperties().forEach(prop => {
    if (prop.getKind() !== SyntaxKind.PropertyAssignment) return
    const init = (prop as any).getInitializer()

    if (init?.getKind() === SyntaxKind.CallExpression) return

    if (init?.getKind() === SyntaxKind.ObjectLiteralExpression) {
      const mapObj = init as ObjectLiteralExpression
      const already = mapObj.getProperties().some(p => p.getText().startsWith(`[${chainAlias}.id]`))

      if (!already) {
        mapObj.addPropertyAssignment({
          name: `[${chainAlias}.id]`,
          initializer: 'zeroAddress',
        })
      }
    }
  })

  await project.save()

  console.log(`✅ ${chainAlias} added to contracts.ts with zeroAddress`)
}

async function updatedTokens(project, chainAlias, exportedName) {
  const source = project.addSourceFileAtPath(TOKENS_FILE)

  let zeroImp = source.getImportDeclaration(i => i.getModuleSpecifierValue() === 'viem')
  if (!zeroImp) {
    zeroImp = source.addImportDeclaration({
      moduleSpecifier: 'viem',
      namedImports: ['zeroAddress'],
    })
  } else if (!zeroImp.getNamedImports().some(n => n.getName() === 'zeroAddress')) {
    zeroImp.addNamedImport('zeroAddress')
  }
  const viemImport = source.getImportDeclaration(i => i.getModuleSpecifierValue() === 'viem/chains')
  if (!viemImport?.getNamedImports().some(i => i.getName() === exportedName)) {
    viemImport?.addNamedImport(exportedName)
  }

  const nativeTpl = `{
  name: 'Ethereum',
  symbol: 'ETH',
  chainId: ${chainAlias}.id,
  decimals: 18,
  logoURI: 'https://cdn.thena.fi/assets/ETH.png',
  address: zeroAddress,
  isNative: true,
}`
  const wrappedTpl = `{
  name: 'Wrapped Ethereum',
  symbol: 'WETH',
  chainId: ${chainAlias}.id,
  decimals: 18,
  logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/WETH.png',
  address: zeroAddress,
}`
  const blankTpl = `{
  name: '',
  symbol: '',
  chainId: ${chainAlias}.id,
  decimals: 18,
  logoURI: '',
  address: zeroAddress,
}`

  const tokenMaps = [
    { name: 'NATIVE_CURRENCY', tpl: nativeTpl },
    { name: 'WRAPPED_NATIVE', tpl: wrappedTpl },
    { name: 'PROTOCOL_TOKEN', tpl: blankTpl },
    { name: 'PROTOCOL_BRIBE_TOKEN', tpl: blankTpl },
    { name: 'PROTOCOL_OPTIONS_TOKEN', tpl: blankTpl },
    { name: 'PROTOCOL_VE_NFT', tpl: blankTpl },
  ] as const

  tokenMaps.forEach(({ name, tpl }) => {
    const decl = source.getVariableDeclaration(name)
    if (!decl) {
      console.warn(`⚠️  Constant ${name} not found in tokens.ts`)
      return
    }
    const obj = decl.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression) as ObjectLiteralExpression

    const exists = obj.getProperties().some(p => p.getText().startsWith(`[${chainAlias}.id]`))

    if (!exists) {
      obj.addPropertyAssignment({
        name: `[${chainAlias}.id]`,
        initializer: tpl,
      })
    }
  })

  await project.save()

  console.log(`✅ ${chainAlias} added to tokens.ts with default values`)
}

async function updatedContent(project, chainAlias, exportedName) {
  const source = project.addSourceFileAtPath(CONTENT_FILE)

  const viemImport = source.getImportDeclaration(i => i.getModuleSpecifierValue() === 'viem/chains')
  if (!viemImport?.getNamedImports().some(i => i.getName() === exportedName)) {
    viemImport?.addNamedImport(exportedName)
  }

  const defaultContent = `{
  title: '',
  chain: ${chainAlias},
  cookie3SiteId: '',
  adroll: { adv_id: '', pix_id: '' },
  branding: {
    tokenLogo: '/projects/PROJECTNAME/logo.png',
    appUrl: '',
    logoUri: '/projects/PROJECTNAME/logo.svg',
    favicon: '/favicon/PROJECTNAME/favicon.ico',
    manifest: '/favicon/PROJECTNAME/site.webmanifest',
  },
  bridge: '',
  bridgePartners: [],
  homeContent: {
    heroTitle: 'home.heroTitle.PROJECTNAME',
    heroText: 'home.heroText.PROJECTNAME',
    heroDesktopBackground: '/projects/PROJECTNAME/hero.png',
    heroLogo: '',
    tokenimicsUrl: '',
    tradeButton: 'home.tradeNow',
    metadataDescription: '',
  },
  socials: {
    twitter: '',
    discord: '',
    medium: '',
    legalDisclaimer: '',
    analyticsUrl: '',
    docs: '',
    gtag: '',
  },
}`

  const pcDecl = source.getVariableDeclaration('projectContentConfig')
  if (!pcDecl) {
    console.warn('⚠️  projectContentConfig not found in content.ts')
  } else {
    const pcObj = pcDecl.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression) as ObjectLiteralExpression

    const exists = pcObj.getProperties().some(p => p.getText().startsWith(`[${chainAlias}.id]`))

    if (!exists) {
      pcObj.addPropertyAssignment({
        name: `[${chainAlias}.id]`,
        initializer: defaultContent,
      })
    }
  }

  await project.save()

  console.log(`✅ ${chainAlias} added to content.ts with default values`)
}

async function updateColors(project, chainAlias, exportedName) {
  const source = project.addSourceFileAtPath(COLORS_FILE)

  const viemImport = source.getImportDeclaration(i => i.getModuleSpecifierValue() === 'viem/chains')
  if (!viemImport?.getNamedImports().some(i => i.getName() === exportedName)) {
    viemImport?.addNamedImport(exportedName)
  }

  const colorsDecl = source.getVariableDeclaration('colorThemes')
  if (!colorsDecl) {
    console.warn('⚠️  colorThemes not found in colors.ts')
    return
  }

  const obj = colorsDecl.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression) as ObjectLiteralExpression

  const exists = obj.getProperties().some(p => p.getText().startsWith(`[${chainAlias}.id]`))

  if (!exists) {
    obj.addPropertyAssignment({
      name: `[${chainAlias}.id]`,
      initializer: 'lynexColors',
    })
  }

  await project.save()
  console.log(`✅ ${chainAlias} added to colors.ts with lynexColors`)
}

async function updateFeatureFlags(project, chainAlias, exportedName) {
  const source = project.addSourceFileAtPath(FEATURE_FLAG_FILE)

  const viemImport = source.getImportDeclaration(i => i.getModuleSpecifierValue() === 'viem/chains')
  if (!viemImport?.getNamedImports().some(i => i.getName() === exportedName)) {
    viemImport?.addNamedImport(exportedName)
  }

  const featureFlagsDecl = source.getVariableDeclaration('FEATURE_FLAGS')
  if (!featureFlagsDecl) {
    console.warn('⚠️  FEATURE_FLAGS not found in featureFlags.ts')
    return
  }

  const obj = featureFlagsDecl.getInitializerIfKindOrThrow(
    SyntaxKind.ObjectLiteralExpression,
  ) as ObjectLiteralExpression

  const exists = obj.getProperties().some(p => p.getText().startsWith(`[${chainAlias}.id]`))

  if (!exists) {
    obj.addPropertyAssignment({
      name: `[${chainAlias}.id]`,
      initializer: `{
        [FeatureFlag.SquidBridge]: false,
        [FeatureFlag.PreMining]: true,
        [FeatureFlag.SingleDeposit]: false,
        [FeatureFlag.Pools]: false,
        [FeatureFlag.Ido]: false,
        [FeatureFlag.Dashboard]: false,
        [FeatureFlag.V2ManageLiquidity]: true,
        [FeatureFlag.showHomepageBannerState]: false,
        [FeatureFlag.SwapChart]: false,
        [FeatureFlag.ProtocolTokenIsLive]: false,
        [FeatureFlag.Roar2EarnMainNav]: true,
      }`,
    })
  }

  await project.save()
  console.log(`✅ ${chainAlias} added to featureFlags.ts with default flags`)
}

async function updateServiceUrls(project, chainAlias, exportedName) {
  const source = project.addSourceFileAtPath(SERVICE_URLS_FILE)

  const viemImport = source.getImportDeclaration(i => i.getModuleSpecifierValue() === 'viem/chains')
  if (!viemImport?.getNamedImports().some(i => i.getName() === exportedName)) {
    viemImport?.addNamedImport(exportedName)
  }

  const urlsDecl = source.getVariableDeclaration('serviceUrls')
  if (!urlsDecl) {
    console.warn('⚠️  serviceUrls not found in serviceUrls.ts')
    return
  }

  const obj = urlsDecl.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression) as ObjectLiteralExpression

  const exists = obj.getProperties().some(p => p.getText().startsWith(`[${chainAlias}.id]`))

  if (!exists) {
    obj.addPropertyAssignment({
      name: `[${chainAlias}.id]`,
      initializer: `{
        backend: isProduction ? 'https://prod-api.lynex.fi' : 'https://staging-api.lynex.fi',
        docs: 'https://lynex.gitbook.io/lynex-docs',
        v1Graph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/lynex-v1/1.0.4/gn',
        fusionGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/lynex-cl/v1.0.2/gn',
        listRepo: isProduction
          ? 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main'
          : 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/staging',
        blockGraph: 'https://api.goldsky.com/api/public/project_cl8ylkiw00krx0hvza0qw17vn/subgraphs/blocks/linea/gn',
        rpcs: ['https://linea.drpc.org', 'https://rpc.linea.build', 'https://linea-rpc.publicnode.com'],
      }`,
    })
  }

  await project.save()
  console.log(`✅ ${chainAlias} added to serviceUrls.ts with default URLs`)
}

async function main() {
  const { chainOrName } = await prompts({
    type: 'text',
    name: 'chainOrName',
    message: 'Enter the chainId (number) or the network name:',
    validate: v => (v.trim().length ? true : 'Cannot be empty'),
  })

  const asNumber = Number(chainOrName)
  const byId = Number.isFinite(asNumber)
  const match = lookupViemChain(byId ? { chainId: asNumber } : { name: chainOrName })

  let chainId: number
  let exportedName: string | undefined

  let newAlias
  let newReadableName
  if (match) {
    ;[exportedName, { id: chainId }] = match // prettier-ignore
    console.log(`✅ Found network "${exportedName}" with chainId ${chainId} in viem/chains`)
  } else if (byId) {
    chainId = asNumber
    console.log(`⚠️  No network exists with chainId ${chainId} in viem/chains; it will be created with defineChain()`)
    const { alias } = await prompts({
      type: 'text',
      name: 'alias',
      message: 'The network does not exist in viem. What name/alias do you want to give it (for code usage)?',
      validate: v => (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(v) ? true : 'Must be a valid TypeScript identifier'),
    })

    const { readableName } = await prompts({
      type: 'text',
      name: 'readableName',
      message: 'Human-readable network name (the "name" property of defineChain):',
      initial: alias,
    })

    exportedName = undefined
    newAlias = alias
    newReadableName = readableName
  } else {
    throw new Error(`No network named "${chainOrName}" was found in viem/chains`)
  }
  const chainAlias = exportedName ?? newAlias
  const project = new Project({
    tsConfigFilePath: path.join(__dirname, '..', 'tsconfig.json'),
    manipulationSettings: { quoteKind: QuoteKind.Single },
  })

  await Promise.all([
    updateChains(project, chainAlias, exportedName, chainId, newReadableName),
    updatedContracts(project, chainAlias, exportedName),
    updatedTokens(project, chainAlias, exportedName),
    updatedContent(project, chainAlias, exportedName),
    updateColors(project, chainAlias, exportedName),
    updateFeatureFlags(project, chainAlias, exportedName),
    updateServiceUrls(project, chainAlias, exportedName),
  ])

  try {
    console.log('🧹 Running yarn format…')
    execSync('yarn format', { stdio: 'inherit' })
    console.log('✅ Format applied by yarn format')
  } catch (err) {
    console.error('⚠️  Error running yarn format:', (err as Error).message)
  }
}

main().catch(e => {
  console.error(e)
  process.exit(1)
})
