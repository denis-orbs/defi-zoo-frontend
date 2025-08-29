# Integral Feature – TAC chain additions (this PR)

## Scope

- Added Integral Pools and Pool Detail pages under `src/app/integral/pools` and `src/app/integral/pool/[address]`
- Implemented list, sorting, and empty states via `ServerTable`; added row-click navigation
- Added Integral Positions UI elements: position list and card, increase/remove liquidity modals
- Added liquidity charts and range visualization components
- Introduced TAC chain configuration, tokens, service URLs, contracts, and feature flags
- Unified GraphQL clients to the global stack (`src/graphql/clients`) with Integral typePolicies and default options

## Key files

- UI: `src/app/integral/pools/*`, `src/components/integral/*`
- State: `src/state/integral/*`
- GraphQL: `src/graphql/clients/index.tsx`, `src/graphql/utils/createApolloClient.ts`, `src/graphql/queries/*`
- Config: `src/config/{chains,colors,content,contracts,featureFlag,serviceUrls,tokens}.ts`

## Technical notes

- Global Apollo `infoClient` applies Integral typePolicies (Pool/Token/Position) and default options matching original
  behavior

## Integral state – architecture notes

This document summarizes how the Integral feature set is wired in this codebase: data sources, clients, caching, and
invalidation.

## GraphQL clients

There is one Integral client stacks in the app:

- Global clients: `src/graphql/clients/index.tsx` – used across features

To avoid configuration drift, the Integral clients import TAC subgraph URLs from the shared constants file
`src/constant/graphql-urls.ts`.

Subgraphs (TAC):

- Info: pool/token/position analytics
- Blocks: historical block timestamps
- Farming: eternal farmings meta

Always lowercase IDs when querying by `id`.

## React Query usage

- Pools list: `useIntegralPools()` → key: `['integralPools', chainId, account]`
  - Fetches via `fetchIntegralPools()` then enriches with APR via `enrichIntegralPoolsData()`
  - `staleTime` and `refetchInterval` derived from `CACHE_DURATION.POOLS_LIST`
- Single pool: `useIntegralPool(poolId)` → key: `['integralPool', chainId, poolId]`
  - `staleTime` and `refetchInterval` from `CACHE_DURATION.POOL_DETAIL`
- Pool fees: `useIntegralPoolFeeData(poolId)` → key: `['integralPoolFees', chainId, poolId]`
- Positions (on-chain): `useIntegralPositions()` reads NPM contract with wagmi `useReadContracts`

### Invalidation

Mutations that adjust liquidity or collect fees should invalidate:

- `['userBalances']`
- `['integralPool', chainId]` (broad pool state)
- `['integralPools', chainId, account]` (list re-compute)
- `['readContracts']` and `['position-fees']` where applicable

If the poolId is available in the mutation context, also invalidate `['integralPool', chainId, poolId]`.

## Data flow

1. SSR fetches pools and enriches with APR; hydrates client
2. Client filters/sorts; table renders
3. Row click navigates to `/integral/pool/[address]`
4. Pool detail fetches pool, native price, fee data, user positions
5. Position formatter gates liquidity read until `pool?.id` is present

## Conventions

- Always lowercase IDs for subgraph selectors
- Prefer shared constants for URLs
- Keep Integral code self-contained under `src/state/integral/`

## Future work

- Expand invalidation to include poolId for all mutations when available
