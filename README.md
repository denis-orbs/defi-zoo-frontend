# Protocol Setup Guide

This document outlines the steps to set up a new protocol within the Lynex frontend codebase.

## Overview

The Lynex frontend supports multiple protocol instances on different chains. Each protocol has its own branding, tokens,
contracts, and configuration, managed through a multi-tenant approach.

## Configuration Files

All protocol configuration is managed in the `src/config` directory:

| File             | Purpose                                       |
| ---------------- | --------------------------------------------- |
| `chains.ts`      | Supported chains and chain-specific utilities |
| `tokens.ts`      | Token definitions for each chain              |
| `contracts.ts`   | Contract addresses for each chain             |
| `content.ts`     | Branding, UI text, and social links           |
| `colors.ts`      | Color themes for each protocol                |
| `serviceUrls.ts` | Backend services, APIs, and RPC endpoints     |
| `featureFlag.ts` | Feature toggles for each chain                |
| `routing.ts`     | Trading routes and aggregator settings        |
| `ido.ts`         | Token sale configuration (optional)           |
| `utils.ts`       | Helper functions for configuration            |

## Setup Steps

### 1. Chain Configuration

In `chains.ts`:

- Import your chain from `viem/chains`
- Add it to `SUPPORTED_CHAINS`
- Update chain-specific settings in `CHAIN_CLAIM_GAS` and `CHAIN_POOL_LIMIT_THRESHOLD`

### 2. Token Configuration

In `tokens.ts`, define the following assets for your protocol:

- `NATIVE_CURRENCY`: The native token of the chain (ETH, etc.)
- `WRAPPED_NATIVE`: The wrapped version of the native token
- `PROTOCOL_TOKEN`: Your protocol's main token
- `PROTOCOL_BRIBE_TOKEN`: Token used for bribes
- `PROTOCOL_OPTIONS_TOKEN`: Options token
- `PROTOCOL_VE_NFT`: Voting escrow NFT token
- `STABLECOINS`: Stablecoins available on your chain
- `BLUECHIPS`: Major tokens on your chain (optional)

### 3. Contract Addresses

In `contracts.ts`:

- Use `createChainAddressMap` for tokens imported from `tokens.ts`
- Add addresses for core protocol contracts:
  - Multicall
  - SolidlyRouter
  - Factory
  - VENFT
  - VEDistributer
  - Voter
  - Minter
- Add API contract addresses:
  - PairAPI
  - VENFTAPI
  - RewardsAPI
- Add third-party router addresses if used
- Add initialization code hashes

### 4. Branding and Content

In `content.ts`:

- Set protocol title and chain
- Configure branding assets:
  - Token logo
  - App URL
  - Logo URI
  - Favicon
  - Manifest
- Add bridge information
- Define home page content:
  - Hero title and text
  - Background images
  - Hero logo (3D model if applicable)
  - Tokenomics URL
  - Homepage cards content
- Add social media links
- Add footer content

### 5. Service URLs

In `serviceUrls.ts`:

- Add backend API endpoints for production and staging
- Set documentation URL
- Configure subgraph endpoints:
  - v1Graph
  - fusionGraph
  - blockGraph
- Set token list repository URL
- Add reliable RPC endpoints

### 6. Feature Flags

In `featureFlag.ts`:

- Enable/disable features for your protocol:
  - Bridge integrations
  - Pre-mining
  - Single deposits
  - Pools page
  - IDO functionality
  - Dashboard
  - Homepage banner
  - Swap chart
  - Protocol token live status
  - Liquidity management versions

### 7. Trading Configuration

In `routing.ts`:

- Configure available quote sources and enable/disable each
- Add third-party aggregator configurations if used
- Define pinned token pairs for easy user access

### 8. Color Theme

In `colors.ts`:

- Define a complete color theme for your protocol:
  - Primary colors (100-950)
  - Secondary colors (200, 400, 600, 800)
  - Tertiary colors (200, 400, 600, 800)
  - Neutral colors (50-950)
  - Button text color
  - Accent colors
  - Focus state color
- Add your theme to the `colorThemes` record

### 9. IDO Configuration (Optional)

If running a token sale, in `ido.ts`:

- Set `enabled` to true
- Configure the title and description
- Set the sale type
- Add banner image path
- Configure offering token and fundraising token

## Environment Variables

Set the following environment variables:

- `NEXT_PUBLIC_DEFAULT_CHAIN_ID`: Your chain ID
- `NEXT_PUBLIC_PRODUCTION`: true for production, false for staging
- `NEXT_PUBLIC_DEFI_ZOO`: Optional integration flag
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`: For wallet connect support

## Deployment Checklist

Before deploying:

1. Contract addresses correctly configured and deployed on-chain
2. Token assets properly defined with correct addresses and decimal places
3. Subgraphs deployed and synced with correct endpoints
4. Backend API services operational
5. Color themes and branding assets set up
6. Feature flags configured for launch stage
7. Environment variables set correctly
8. RPC endpoints reliable
9. Social links and documentation URLs accessible
