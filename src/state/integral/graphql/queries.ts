import { gql } from '@apollo/client'

// Token fragment
export const TOKEN_FRAGMENT = gql`
  fragment TokenFields on Token {
    id
    symbol
    name
    decimals
    derivedMatic
    volume
    volumeUSD
    feesUSD
    untrackedVolumeUSD
    totalValueLocked
    totalValueLockedUSD
    totalValueLockedUSDUntracked
    txCount
    poolCount
    whitelistPools
  }
`

// Pool fragment
export const POOL_FRAGMENT = gql`
  fragment PoolFields on Pool {
    id
    fee
    token0 {
      ...TokenFields
    }
    token1 {
      ...TokenFields
    }
    sqrtPrice
    liquidity
    tick
    tickSpacing
    totalValueLockedUSD
    volumeUSD
    feesUSD
    untrackedFeesUSD
    token0Price
    token1Price
    deployer
  }
`

// Pool day data fragment
export const POOL_DAY_DATA_FRAGMENT = gql`
  fragment PoolDayDataFields on PoolDayData {
    feesUSD
    tvlUSD
    volumeUSD
    id
    date
    token0Price
    token1Price
  }
`

// Position fragment
export const POSITION_FRAGMENT = gql`
  fragment PositionFields on Position {
    id
    owner
    pool {
      id
      token0 {
        id
        symbol
        decimals
      }
      token1 {
        id
        symbol
        decimals
      }
      fee
      sqrtPrice
      tick
    }
    tickLower {
      tickIdx
    }
    tickUpper {
      tickIdx
    }
    liquidity
    depositedToken0
    depositedToken1
    withdrawnToken0
    withdrawnToken1
    collectedFeesToken0
    collectedFeesToken1
    feeGrowthInside0LastX128
    feeGrowthInside1LastX128
    token0 {
      id
      symbol
      decimals
    }
    token1 {
      id
      symbol
      decimals
    }
  }
`

// Query: Get all pools with day data
export const POOLS_LIST_QUERY = gql`
  ${TOKEN_FRAGMENT}
  ${POOL_FRAGMENT}
  ${POOL_DAY_DATA_FRAGMENT}
  query PoolsList {
    pools(first: 1000, orderBy: totalValueLockedUSD, orderDirection: desc) {
      ...PoolFields
      poolDayData(first: 1, orderBy: date, orderDirection: desc) {
        ...PoolDayDataFields
      }
    }
  }
`

// Query: Get single pool by ID
export const SINGLE_POOL_QUERY = gql`
  ${TOKEN_FRAGMENT}
  ${POOL_FRAGMENT}
  query SinglePool($poolId: ID!) {
    pool(id: $poolId) {
      ...PoolFields
    }
  }
`

// Query: Get multiple pools by IDs
export const MULTIPLE_POOLS_QUERY = gql`
  ${TOKEN_FRAGMENT}
  ${POOL_FRAGMENT}
  query MultiplePools($poolIds: [ID!]) {
    pools(where: { id_in: $poolIds }) {
      ...PoolFields
    }
  }
`

// Query: Get pool fee data
export const POOL_FEE_DATA_QUERY = gql`
  query PoolFeeData($poolId: String) {
    poolDayDatas(where: { pool: $poolId }, orderBy: date, orderDirection: desc, first: 30) {
      feesUSD
      date
    }
  }
`

// Query: Get user positions
export const USER_POSITIONS_QUERY = gql`
  ${POSITION_FRAGMENT}
  query UserPositions($owner: String!) {
    positions(where: { owner: $owner, liquidity_gt: "0" }) {
      ...PositionFields
    }
  }
`

// Query: Get single position
export const SINGLE_POSITION_QUERY = gql`
  ${POSITION_FRAGMENT}
  query SinglePosition($positionId: ID!) {
    position(id: $positionId) {
      ...PositionFields
    }
  }
`

// Query: Get pool ticks (for charts)
export const POOL_TICKS_QUERY = gql`
  query PoolTicks($poolAddress: String!, $skip: Int!) {
    ticks(first: 1000, skip: $skip, where: { poolAddress: $poolAddress }, orderBy: tickIdx) {
      tickIdx
      liquidityNet
      liquidityGross
      price0
      price1
    }
  }
`

// Query: Get pool day datas (for charts)
export const POOL_DAY_DATAS_QUERY = gql`
  ${POOL_DAY_DATA_FRAGMENT}
  query PoolDayDatas($poolId: String!, $from: Int!, $to: Int!) {
    poolDayDatas(orderBy: date, orderDirection: asc, where: { pool: $poolId, date_gt: $from, date_lt: $to }) {
      date
      pool {
        id
        totalValueLockedToken0
        totalValueLockedToken1
        txCount
      }
      ...PoolDayDataFields
    }
  }
`

// Query: Get pool hour datas (for charts)
export const POOL_HOUR_DATAS_QUERY = gql`
  query PoolHourDatas($poolId: String!, $from: Int!, $to: Int!) {
    poolHourDatas(
      orderBy: periodStartUnix
      orderDirection: asc
      where: { pool: $poolId, periodStartUnix_gt: $from, periodStartUnix_lt: $to }
    ) {
      periodStartUnix
      pool {
        id
        totalValueLockedToken0
        totalValueLockedToken1
        txCount
      }
      feesUSD
      tvlUSD
      volumeUSD
      id
      token0Price
      token1Price
    }
  }
`

// Query: Get native price (for USD conversions)
export const NATIVE_PRICE_QUERY = gql`
  query NativePrice {
    bundles(first: 1) {
      id
      maticPriceUSD
    }
  }
`

// Query: Get active farmings
export const ACTIVE_FARMINGS_QUERY = gql`
  query ActiveFarmings {
    eternalFarmings(where: { isDeactivated: false }) {
      id
      pool
      rewardToken
      bonusRewardToken
      rewardRate
      bonusRewardRate
      startTime
      endTime
      nonce
    }
  }
`

// Query: Get farming deposits
export const DEPOSITS_QUERY = gql`
  query Deposits($owner: String!) {
    deposits(where: { owner: $owner }) {
      id
      owner
      pool
      eternalFarming
      liquidity
      enteredInFarming
      tokensLocked
    }
  }
`

// Query: Get blocks by timestamps (for historical data)
export const BLOCKS_BY_TIMESTAMPS_QUERY = gql`
  query BlocksByTimestamps($timestamps: [Int!]!) {
    blocks(first: 1000, orderBy: timestamp, orderDirection: asc, where: { timestamp_in: $timestamps }) {
      id
      number
      timestamp
    }
  }
`
