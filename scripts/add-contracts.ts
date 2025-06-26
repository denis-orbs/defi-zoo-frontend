#!/usr/bin/env ts-node
/* eslint-disable no-console */

import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import prompts from 'prompts'
import { Project, PropertyAssignment, QuoteKind, SyntaxKind } from 'ts-morph'
import * as viemChains from 'viem/chains'

import { ContractName } from '@/config/contracts'

import { getSupportedChainById } from '../src/config/chains'

const ROOT = path.join(__dirname, '..')
const CHAINS_FILE = path.join(ROOT, 'src/config/chains.ts')
const CONTRACTS_FILE = path.join(ROOT, 'src/config/contracts.ts')
const TOKENS_FILE = path.join(ROOT, 'src/config/tokens.ts')
const BASE_CONFIG_FILE = path.join(ROOT, 'scripts/baseConfig.ts')

const CONTRACT_ADDRESS_MAP: Partial<Record<keyof typeof ContractName, string[]>> = {
  SolidlyRouter: ['deployConfig.routerV2Address.address', 'deployConfig.dexConfig.solidlyRouterAddress.address'],
  Factory: ['deployConfig.pairFactoryAddress.address', 'deployConfig.dexConfig.solidlyPairFactoryAddress.address'],
  VENFT: ['deployedContracts.voting.veToken.address'],
  VEDistributer: ['deployedContracts.rewards.RewardsDistributor.address'],
  Voter: ['deployedContracts.voting.voterV5.address'],
  Minter: ['deployedContracts.rewards.minterV2.address'],
  PairAPI: ['deployedContracts.lens.pairApi.address'],
  VENFTAPI: ['deployedContracts.lens.veNFTApiV2.address'],
  RewardsAPI: ['deployedContracts.lens.rewardApiV2.address'],
}

const TOKEN_ADDRESS_MAP: Record<string, { constName: string }> = {
  'deployedContracts.tokens.configWeth.address': { constName: 'WRAPPED_NATIVE' },
  'deployedContracts.tokens.protocolToken.address': { constName: 'PROTOCOL_TOKEN' },
  'deployedContracts.tokens.bveProtocolToken.address': { constName: 'PROTOCOL_BRIBE_TOKEN' },
  'deployedContracts.tokens.oToken.address': { constName: 'PROTOCOL_OPTIONS_TOKEN' },
  'deployedContracts.voting.veToken.address': { constName: 'PROTOCOL_VE_NFT' },
}

const deepGet = (obj: any, pathStr: string): any => pathStr.split('.').reduce((o, k) => (o ? o[k] : undefined), obj)

async function loadBaseConfig() {
  if (!existsSync(BASE_CONFIG_FILE)) throw new Error(`Could not find ${BASE_CONFIG_FILE}`)
  return import(BASE_CONFIG_FILE)
}

function findChainAlias(project: Project, chainId: number): string | undefined {
  const chainsSrc = project.addSourceFileAtPath(CHAINS_FILE)
  const aliasArray = chainsSrc
    .getVariableDeclaration('SUPPORTED_CHAINS')!
    .getInitializerIfKindOrThrow(SyntaxKind.ArrayLiteralExpression)
    .getElements()
    .map(el => el.getText().trim())

  for (const alias of aliasArray) {
    if ((viemChains as any)[alias]?.id === chainId) return alias
    const decl = chainsSrc.getVariableDeclaration(alias)
    const m = decl
      ?.getInitializer()
      ?.getText()
      .match(/id:\s*(\d+)/)
    if (m && Number(m[1]) === chainId) return alias
  }
  return undefined
}

function updateContracts(project: Project, chainAlias: string, resolved: Record<keyof typeof ContractName, string>) {
  const src = project.addSourceFileAtPath(CONTRACTS_FILE)
  const decl = src.getVariableDeclaration('CONTRACTS')!
  const rootObj = decl.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression)

  for (const [cKey, addr] of Object.entries(resolved)) {
    const prop = rootObj.getProperty(
      p =>
        p.getKind() === SyntaxKind.PropertyAssignment &&
        (p as PropertyAssignment).getName() === `[ContractName.${cKey}]`,
    ) as PropertyAssignment | undefined
    if (!prop) {
      console.warn(`⚠️  Missing section [ContractName.${cKey}] in CONTRACTS`)
    } else {
      const mapObj = prop.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression)
      const key = `[${chainAlias}.id]`
      const existing = mapObj.getProperty(
        p => p.getKind() === SyntaxKind.PropertyAssignment && (p as PropertyAssignment).getName() === key,
      ) as PropertyAssignment | undefined

      if (existing) {
        existing.setInitializer(`'${addr}'`)
      } else {
        mapObj.addPropertyAssignment({
          name: key,
          initializer: `'${addr}'`,
        })
      }
    }
    const mapObj = prop.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression)
    const key = `[${chainAlias}.id]`
    const existing = mapObj.getProperty(
      p => p.getKind() === SyntaxKind.PropertyAssignment && (p as PropertyAssignment).getName() === key,
    ) as PropertyAssignment | undefined

    if (existing) {
      existing.setInitializer(`'${addr}'`)
    } else {
      mapObj.addPropertyAssignment({
        name: key,
        initializer: `'${addr}'`,
      })
    }
  }
}

function updateTokens(project: Project, chainAlias: string, resolved: Record<string, string>) {
  const src = project.addSourceFileAtPath(TOKENS_FILE)
  for (const [constName, addr] of Object.entries(resolved)) {
    const decl = src.getVariableDeclaration(constName)
    if (!decl) {
      console.warn(`⚠️  Could not find constant ${constName} in tokens.ts`)
      return
    }
    const mapObj = decl.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression)
    const key = `[${chainAlias}.id]`
    const entry = mapObj.getProperty(
      p => p.getKind() === SyntaxKind.PropertyAssignment && (p as PropertyAssignment).getName() === key,
    ) as PropertyAssignment | undefined

    if (!entry) {
      console.warn(`⚠️  Entry ${key} does not exist in ${constName}`)
    } else {
      const assetObj = entry.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression)
      const addrProp = assetObj.getProperty('address') as PropertyAssignment | undefined
      if (addrProp) {
        addrProp.setInitializer(`'${addr}'`)
      } else {
        assetObj.addPropertyAssignment({ name: 'address', initializer: `'${addr}'` })
      }
    }

    const assetObj = entry.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression)
    const addrProp = assetObj.getProperty('address') as PropertyAssignment | undefined
    if (addrProp) {
      addrProp.setInitializer(`'${addr}'`)
    } else {
      assetObj.addPropertyAssignment({ name: 'address', initializer: `'${addr}'` })
    }
  }
}

async function main() {
  const { chainIdInput } = await prompts({
    type: 'number',
    name: 'chainIdInput',
    message: 'For which chainId do you want to update the addresses?',
    validate: v => (Number.isInteger(v) && v > 0 ? true : 'Invalid number'),
  })
  const chainId = Number(chainIdInput)

  try {
    getSupportedChainById(chainId as any)
  } catch {
    console.log(`🚫 ChainId ${chainId} is not configured. Run "add-network.ts" first.`)
    return
  }

  const project = new Project({
    tsConfigFilePath: path.join(ROOT, 'tsconfig.json'),
    manipulationSettings: { quoteKind: QuoteKind.Single },
  })
  const chainAlias = findChainAlias(project, chainId)
  if (!chainAlias) {
    console.error(`❌ Could not find alias for id ${chainId}`)
    return
  }
  console.log(`🔗 Detected alias: ${chainAlias}`)

  const { deployment } = await loadBaseConfig()

  const resolvedContracts: Record<keyof typeof ContractName, string> = {} as any
  for (const [cKey, paths] of Object.entries(CONTRACT_ADDRESS_MAP)) {
    for (const pathStr of paths as string[]) {
      const val = deepGet(deployment, pathStr)
      if (typeof val === 'string' && val.startsWith('0x') && val.length === 42) {
        resolvedContracts[cKey as keyof typeof ContractName] = val
        break // Solo toma la primera válida
      }
    }
  }

  const resolvedTokens: Record<string, string> = {}
  for (const [pathStr, { constName }] of Object.entries(TOKEN_ADDRESS_MAP)) {
    const val = deepGet(deployment, pathStr)
    console.log(pathStr, val)
    if (typeof val === 'string' && val.startsWith('0x') && val.length === 42) {
      resolvedTokens[constName] = val
    } else {
      console.warn(`⚠️  No valid address found in ${pathStr}`)
    }
  }

  if (!Object.keys(resolvedContracts).length && !Object.keys(resolvedTokens).length) {
    console.log('🚫 Nothing to update. Done.')
    return
  }

  if (Object.keys(resolvedContracts).length) updateContracts(project, chainAlias, resolvedContracts)
  if (Object.keys(resolvedTokens).length) updateTokens(project, chainAlias, resolvedTokens)

  await project.save()
  console.log('✅ Configurations updated')

  try {
    console.log('🧹 Running yarn format…')
    execSync('yarn format', { stdio: 'inherit' })
    console.log('✅ Format applied')
  } catch (e) {
    console.error('⚠️  yarn format failed:', (e as Error).message)
  }
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
