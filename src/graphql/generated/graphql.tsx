import { gql } from '@apollo/client'
import * as Apollo from '@apollo/client'

export type Maybe<T> = T | null
export type InputMaybe<T> = Maybe<T>
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] }
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> }
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> }
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never }
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never }
const defaultOptions = {} as const
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string }
  String: { input: string; output: string }
  Boolean: { input: boolean; output: boolean }
  Int: { input: number; output: number }
  Float: { input: number; output: number }
  BigDecimal: { input: string; output: string }
  BigInt: { input: string; output: string }
  Bytes: { input: string; output: string }
  /**
   * 8 bytes signed integer
   *
   */
  Int8: { input: number; output: number }
  /**
   * A string representation of microseconds UNIX timestamp (16 digits)
   *
   */
  Timestamp: { input: number; output: number }
}

export enum Aggregation_Interval {
  Day = 'day',
  Hour = 'hour',
}

export type AlgebraDayData = {
  __typename?: 'AlgebraDayData'
  date: Scalars['Int']['output']
  feesUSD: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  tvlUSD: Scalars['BigDecimal']['output']
  txCount: Scalars['BigInt']['output']
  volumeMatic: Scalars['BigDecimal']['output']
  volumeUSD: Scalars['BigDecimal']['output']
  volumeUSDUntracked: Scalars['BigDecimal']['output']
}

export type AlgebraDayData_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<AlgebraDayData_Filter>>>
  date?: InputMaybe<Scalars['Int']['input']>
  date_gt?: InputMaybe<Scalars['Int']['input']>
  date_gte?: InputMaybe<Scalars['Int']['input']>
  date_in?: InputMaybe<Array<Scalars['Int']['input']>>
  date_lt?: InputMaybe<Scalars['Int']['input']>
  date_lte?: InputMaybe<Scalars['Int']['input']>
  date_not?: InputMaybe<Scalars['Int']['input']>
  date_not_in?: InputMaybe<Array<Scalars['Int']['input']>>
  feesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  or?: InputMaybe<Array<InputMaybe<AlgebraDayData_Filter>>>
  tvlUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  tvlUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  txCount?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  txCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  volumeMatic?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeMatic_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSDUntracked_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum AlgebraDayData_OrderBy {
  Date = 'date',
  FeesUsd = 'feesUSD',
  Id = 'id',
  TvlUsd = 'tvlUSD',
  TxCount = 'txCount',
  VolumeMatic = 'volumeMatic',
  VolumeUsd = 'volumeUSD',
  VolumeUsdUntracked = 'volumeUSDUntracked',
}

export type AlgebraHourData = {
  __typename?: 'AlgebraHourData'
  date: Scalars['Int']['output']
  feesUSD: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  tvlUSD: Scalars['BigDecimal']['output']
  txCount: Scalars['BigInt']['output']
  volumeMatic: Scalars['BigDecimal']['output']
  volumeUSD: Scalars['BigDecimal']['output']
  volumeUSDUntracked: Scalars['BigDecimal']['output']
}

export type AlgebraHourData_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<AlgebraHourData_Filter>>>
  date?: InputMaybe<Scalars['Int']['input']>
  date_gt?: InputMaybe<Scalars['Int']['input']>
  date_gte?: InputMaybe<Scalars['Int']['input']>
  date_in?: InputMaybe<Array<Scalars['Int']['input']>>
  date_lt?: InputMaybe<Scalars['Int']['input']>
  date_lte?: InputMaybe<Scalars['Int']['input']>
  date_not?: InputMaybe<Scalars['Int']['input']>
  date_not_in?: InputMaybe<Array<Scalars['Int']['input']>>
  feesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  or?: InputMaybe<Array<InputMaybe<AlgebraHourData_Filter>>>
  tvlUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  tvlUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  txCount?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  txCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  volumeMatic?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeMatic_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeMatic_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSDUntracked_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSDUntracked_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum AlgebraHourData_OrderBy {
  Date = 'date',
  FeesUsd = 'feesUSD',
  Id = 'id',
  TvlUsd = 'tvlUSD',
  TxCount = 'txCount',
  VolumeMatic = 'volumeMatic',
  VolumeUsd = 'volumeUSD',
  VolumeUsdUntracked = 'volumeUSDUntracked',
}

export type Block = {
  __typename?: 'Block'
  author?: Maybe<Scalars['String']['output']>
  difficulty?: Maybe<Scalars['BigInt']['output']>
  gasLimit?: Maybe<Scalars['BigInt']['output']>
  gasUsed?: Maybe<Scalars['BigInt']['output']>
  id: Scalars['ID']['output']
  number: Scalars['BigInt']['output']
  parentHash?: Maybe<Scalars['String']['output']>
  receiptsRoot?: Maybe<Scalars['String']['output']>
  size?: Maybe<Scalars['BigInt']['output']>
  stateRoot?: Maybe<Scalars['String']['output']>
  timestamp: Scalars['BigInt']['output']
  totalDifficulty?: Maybe<Scalars['BigInt']['output']>
  transactionsRoot?: Maybe<Scalars['String']['output']>
  unclesHash?: Maybe<Scalars['String']['output']>
}

export type BlockChangedFilter = {
  number_gte: Scalars['Int']['input']
}

export type Block_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Block_Filter>>>
  author?: InputMaybe<Scalars['String']['input']>
  author_contains?: InputMaybe<Scalars['String']['input']>
  author_contains_nocase?: InputMaybe<Scalars['String']['input']>
  author_ends_with?: InputMaybe<Scalars['String']['input']>
  author_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  author_gt?: InputMaybe<Scalars['String']['input']>
  author_gte?: InputMaybe<Scalars['String']['input']>
  author_in?: InputMaybe<Array<Scalars['String']['input']>>
  author_lt?: InputMaybe<Scalars['String']['input']>
  author_lte?: InputMaybe<Scalars['String']['input']>
  author_not?: InputMaybe<Scalars['String']['input']>
  author_not_contains?: InputMaybe<Scalars['String']['input']>
  author_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  author_not_ends_with?: InputMaybe<Scalars['String']['input']>
  author_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  author_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  author_not_starts_with?: InputMaybe<Scalars['String']['input']>
  author_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  author_starts_with?: InputMaybe<Scalars['String']['input']>
  author_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  difficulty?: InputMaybe<Scalars['BigInt']['input']>
  difficulty_gt?: InputMaybe<Scalars['BigInt']['input']>
  difficulty_gte?: InputMaybe<Scalars['BigInt']['input']>
  difficulty_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  difficulty_lt?: InputMaybe<Scalars['BigInt']['input']>
  difficulty_lte?: InputMaybe<Scalars['BigInt']['input']>
  difficulty_not?: InputMaybe<Scalars['BigInt']['input']>
  difficulty_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  gasLimit?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_gt?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_gte?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  gasLimit_lt?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_lte?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_not?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  gasUsed?: InputMaybe<Scalars['BigInt']['input']>
  gasUsed_gt?: InputMaybe<Scalars['BigInt']['input']>
  gasUsed_gte?: InputMaybe<Scalars['BigInt']['input']>
  gasUsed_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  gasUsed_lt?: InputMaybe<Scalars['BigInt']['input']>
  gasUsed_lte?: InputMaybe<Scalars['BigInt']['input']>
  gasUsed_not?: InputMaybe<Scalars['BigInt']['input']>
  gasUsed_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  number?: InputMaybe<Scalars['BigInt']['input']>
  number_gt?: InputMaybe<Scalars['BigInt']['input']>
  number_gte?: InputMaybe<Scalars['BigInt']['input']>
  number_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  number_lt?: InputMaybe<Scalars['BigInt']['input']>
  number_lte?: InputMaybe<Scalars['BigInt']['input']>
  number_not?: InputMaybe<Scalars['BigInt']['input']>
  number_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<Block_Filter>>>
  parentHash?: InputMaybe<Scalars['String']['input']>
  parentHash_contains?: InputMaybe<Scalars['String']['input']>
  parentHash_contains_nocase?: InputMaybe<Scalars['String']['input']>
  parentHash_ends_with?: InputMaybe<Scalars['String']['input']>
  parentHash_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  parentHash_gt?: InputMaybe<Scalars['String']['input']>
  parentHash_gte?: InputMaybe<Scalars['String']['input']>
  parentHash_in?: InputMaybe<Array<Scalars['String']['input']>>
  parentHash_lt?: InputMaybe<Scalars['String']['input']>
  parentHash_lte?: InputMaybe<Scalars['String']['input']>
  parentHash_not?: InputMaybe<Scalars['String']['input']>
  parentHash_not_contains?: InputMaybe<Scalars['String']['input']>
  parentHash_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  parentHash_not_ends_with?: InputMaybe<Scalars['String']['input']>
  parentHash_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  parentHash_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  parentHash_not_starts_with?: InputMaybe<Scalars['String']['input']>
  parentHash_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  parentHash_starts_with?: InputMaybe<Scalars['String']['input']>
  parentHash_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  receiptsRoot?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_contains?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_contains_nocase?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_ends_with?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_gt?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_gte?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_in?: InputMaybe<Array<Scalars['String']['input']>>
  receiptsRoot_lt?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_lte?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_not?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_not_contains?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_not_ends_with?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  receiptsRoot_not_starts_with?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_starts_with?: InputMaybe<Scalars['String']['input']>
  receiptsRoot_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  size?: InputMaybe<Scalars['BigInt']['input']>
  size_gt?: InputMaybe<Scalars['BigInt']['input']>
  size_gte?: InputMaybe<Scalars['BigInt']['input']>
  size_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  size_lt?: InputMaybe<Scalars['BigInt']['input']>
  size_lte?: InputMaybe<Scalars['BigInt']['input']>
  size_not?: InputMaybe<Scalars['BigInt']['input']>
  size_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  stateRoot?: InputMaybe<Scalars['String']['input']>
  stateRoot_contains?: InputMaybe<Scalars['String']['input']>
  stateRoot_contains_nocase?: InputMaybe<Scalars['String']['input']>
  stateRoot_ends_with?: InputMaybe<Scalars['String']['input']>
  stateRoot_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  stateRoot_gt?: InputMaybe<Scalars['String']['input']>
  stateRoot_gte?: InputMaybe<Scalars['String']['input']>
  stateRoot_in?: InputMaybe<Array<Scalars['String']['input']>>
  stateRoot_lt?: InputMaybe<Scalars['String']['input']>
  stateRoot_lte?: InputMaybe<Scalars['String']['input']>
  stateRoot_not?: InputMaybe<Scalars['String']['input']>
  stateRoot_not_contains?: InputMaybe<Scalars['String']['input']>
  stateRoot_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  stateRoot_not_ends_with?: InputMaybe<Scalars['String']['input']>
  stateRoot_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  stateRoot_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  stateRoot_not_starts_with?: InputMaybe<Scalars['String']['input']>
  stateRoot_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  stateRoot_starts_with?: InputMaybe<Scalars['String']['input']>
  stateRoot_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  timestamp?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  totalDifficulty?: InputMaybe<Scalars['BigInt']['input']>
  totalDifficulty_gt?: InputMaybe<Scalars['BigInt']['input']>
  totalDifficulty_gte?: InputMaybe<Scalars['BigInt']['input']>
  totalDifficulty_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  totalDifficulty_lt?: InputMaybe<Scalars['BigInt']['input']>
  totalDifficulty_lte?: InputMaybe<Scalars['BigInt']['input']>
  totalDifficulty_not?: InputMaybe<Scalars['BigInt']['input']>
  totalDifficulty_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  transactionsRoot?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_contains?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_ends_with?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_gt?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_gte?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_in?: InputMaybe<Array<Scalars['String']['input']>>
  transactionsRoot_lt?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_lte?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_not?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_not_contains?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_not_ends_with?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  transactionsRoot_not_starts_with?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_starts_with?: InputMaybe<Scalars['String']['input']>
  transactionsRoot_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  unclesHash?: InputMaybe<Scalars['String']['input']>
  unclesHash_contains?: InputMaybe<Scalars['String']['input']>
  unclesHash_contains_nocase?: InputMaybe<Scalars['String']['input']>
  unclesHash_ends_with?: InputMaybe<Scalars['String']['input']>
  unclesHash_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  unclesHash_gt?: InputMaybe<Scalars['String']['input']>
  unclesHash_gte?: InputMaybe<Scalars['String']['input']>
  unclesHash_in?: InputMaybe<Array<Scalars['String']['input']>>
  unclesHash_lt?: InputMaybe<Scalars['String']['input']>
  unclesHash_lte?: InputMaybe<Scalars['String']['input']>
  unclesHash_not?: InputMaybe<Scalars['String']['input']>
  unclesHash_not_contains?: InputMaybe<Scalars['String']['input']>
  unclesHash_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  unclesHash_not_ends_with?: InputMaybe<Scalars['String']['input']>
  unclesHash_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  unclesHash_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  unclesHash_not_starts_with?: InputMaybe<Scalars['String']['input']>
  unclesHash_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  unclesHash_starts_with?: InputMaybe<Scalars['String']['input']>
  unclesHash_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
}

export type Block_Height = {
  hash?: InputMaybe<Scalars['Bytes']['input']>
  number?: InputMaybe<Scalars['Int']['input']>
  number_gte?: InputMaybe<Scalars['Int']['input']>
}

export enum Block_OrderBy {
  Author = 'author',
  Difficulty = 'difficulty',
  GasLimit = 'gasLimit',
  GasUsed = 'gasUsed',
  Id = 'id',
  Number = 'number',
  ParentHash = 'parentHash',
  ReceiptsRoot = 'receiptsRoot',
  Size = 'size',
  StateRoot = 'stateRoot',
  Timestamp = 'timestamp',
  TotalDifficulty = 'totalDifficulty',
  TransactionsRoot = 'transactionsRoot',
  UnclesHash = 'unclesHash',
}

export type Bundle = {
  __typename?: 'Bundle'
  id: Scalars['ID']['output']
  maticPriceUSD: Scalars['BigDecimal']['output']
}

export type Bundle_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Bundle_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  maticPriceUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  maticPriceUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  maticPriceUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  maticPriceUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  maticPriceUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  maticPriceUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  maticPriceUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  maticPriceUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  or?: InputMaybe<Array<InputMaybe<Bundle_Filter>>>
}

export enum Bundle_OrderBy {
  Id = 'id',
  MaticPriceUsd = 'maticPriceUSD',
}

export type Burn = {
  __typename?: 'Burn'
  amount: Scalars['BigInt']['output']
  amount0: Scalars['BigDecimal']['output']
  amount1: Scalars['BigDecimal']['output']
  amountUSD?: Maybe<Scalars['BigDecimal']['output']>
  id: Scalars['ID']['output']
  logIndex?: Maybe<Scalars['BigInt']['output']>
  origin: Scalars['Bytes']['output']
  owner?: Maybe<Scalars['Bytes']['output']>
  pool: Pool
  tickLower: Scalars['BigInt']['output']
  tickUpper: Scalars['BigInt']['output']
  timestamp: Scalars['BigInt']['output']
  token0: Token
  token1: Token
  transaction: Transaction
}

export type BurnFeeCache = {
  __typename?: 'BurnFeeCache'
  id: Scalars['ID']['output']
  pluginFee: Scalars['BigInt']['output']
}

export type BurnFeeCache_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<BurnFeeCache_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  or?: InputMaybe<Array<InputMaybe<BurnFeeCache_Filter>>>
  pluginFee?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_gt?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_gte?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  pluginFee_lt?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_lte?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_not?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
}

export enum BurnFeeCache_OrderBy {
  Id = 'id',
  PluginFee = 'pluginFee',
}

export type Burn_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  amount?: InputMaybe<Scalars['BigInt']['input']>
  amount0?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amountUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amountUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount_gt?: InputMaybe<Scalars['BigInt']['input']>
  amount_gte?: InputMaybe<Scalars['BigInt']['input']>
  amount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  amount_lt?: InputMaybe<Scalars['BigInt']['input']>
  amount_lte?: InputMaybe<Scalars['BigInt']['input']>
  amount_not?: InputMaybe<Scalars['BigInt']['input']>
  amount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  and?: InputMaybe<Array<InputMaybe<Burn_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  logIndex?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_gt?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_gte?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  logIndex_lt?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_lte?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_not?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<Burn_Filter>>>
  origin?: InputMaybe<Scalars['Bytes']['input']>
  origin_contains?: InputMaybe<Scalars['Bytes']['input']>
  origin_gt?: InputMaybe<Scalars['Bytes']['input']>
  origin_gte?: InputMaybe<Scalars['Bytes']['input']>
  origin_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  origin_lt?: InputMaybe<Scalars['Bytes']['input']>
  origin_lte?: InputMaybe<Scalars['Bytes']['input']>
  origin_not?: InputMaybe<Scalars['Bytes']['input']>
  origin_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  origin_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner?: InputMaybe<Scalars['Bytes']['input']>
  owner_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_gt?: InputMaybe<Scalars['Bytes']['input']>
  owner_gte?: InputMaybe<Scalars['Bytes']['input']>
  owner_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner_lt?: InputMaybe<Scalars['Bytes']['input']>
  owner_lte?: InputMaybe<Scalars['Bytes']['input']>
  owner_not?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  tickLower?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_gt?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_gte?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickLower_lt?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_lte?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_not?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickUpper?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_gt?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_gte?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickUpper_lt?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_lte?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_not?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  token0?: InputMaybe<Scalars['String']['input']>
  token0_?: InputMaybe<Token_Filter>
  token0_contains?: InputMaybe<Scalars['String']['input']>
  token0_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token0_ends_with?: InputMaybe<Scalars['String']['input']>
  token0_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_gt?: InputMaybe<Scalars['String']['input']>
  token0_gte?: InputMaybe<Scalars['String']['input']>
  token0_in?: InputMaybe<Array<Scalars['String']['input']>>
  token0_lt?: InputMaybe<Scalars['String']['input']>
  token0_lte?: InputMaybe<Scalars['String']['input']>
  token0_not?: InputMaybe<Scalars['String']['input']>
  token0_not_contains?: InputMaybe<Scalars['String']['input']>
  token0_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token0_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token0_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token0_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token0_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_starts_with?: InputMaybe<Scalars['String']['input']>
  token0_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1?: InputMaybe<Scalars['String']['input']>
  token1_?: InputMaybe<Token_Filter>
  token1_contains?: InputMaybe<Scalars['String']['input']>
  token1_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token1_ends_with?: InputMaybe<Scalars['String']['input']>
  token1_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_gt?: InputMaybe<Scalars['String']['input']>
  token1_gte?: InputMaybe<Scalars['String']['input']>
  token1_in?: InputMaybe<Array<Scalars['String']['input']>>
  token1_lt?: InputMaybe<Scalars['String']['input']>
  token1_lte?: InputMaybe<Scalars['String']['input']>
  token1_not?: InputMaybe<Scalars['String']['input']>
  token1_not_contains?: InputMaybe<Scalars['String']['input']>
  token1_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token1_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token1_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token1_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token1_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_starts_with?: InputMaybe<Scalars['String']['input']>
  token1_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction?: InputMaybe<Scalars['String']['input']>
  transaction_?: InputMaybe<Transaction_Filter>
  transaction_contains?: InputMaybe<Scalars['String']['input']>
  transaction_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_gt?: InputMaybe<Scalars['String']['input']>
  transaction_gte?: InputMaybe<Scalars['String']['input']>
  transaction_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_lt?: InputMaybe<Scalars['String']['input']>
  transaction_lte?: InputMaybe<Scalars['String']['input']>
  transaction_not?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_not_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
}

export enum Burn_OrderBy {
  Amount = 'amount',
  Amount0 = 'amount0',
  Amount1 = 'amount1',
  AmountUsd = 'amountUSD',
  Id = 'id',
  LogIndex = 'logIndex',
  Origin = 'origin',
  Owner = 'owner',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  TickLower = 'tickLower',
  TickUpper = 'tickUpper',
  Timestamp = 'timestamp',
  Token0 = 'token0',
  Token0Decimals = 'token0__decimals',
  Token0DerivedMatic = 'token0__derivedMatic',
  Token0FeesUsd = 'token0__feesUSD',
  Token0Id = 'token0__id',
  Token0Name = 'token0__name',
  Token0PoolCount = 'token0__poolCount',
  Token0Symbol = 'token0__symbol',
  Token0TotalSupply = 'token0__totalSupply',
  Token0TotalValueLocked = 'token0__totalValueLocked',
  Token0TotalValueLockedUsd = 'token0__totalValueLockedUSD',
  Token0TotalValueLockedUsdUntracked = 'token0__totalValueLockedUSDUntracked',
  Token0TxCount = 'token0__txCount',
  Token0UntrackedVolumeUsd = 'token0__untrackedVolumeUSD',
  Token0Volume = 'token0__volume',
  Token0VolumeUsd = 'token0__volumeUSD',
  Token1 = 'token1',
  Token1Decimals = 'token1__decimals',
  Token1DerivedMatic = 'token1__derivedMatic',
  Token1FeesUsd = 'token1__feesUSD',
  Token1Id = 'token1__id',
  Token1Name = 'token1__name',
  Token1PoolCount = 'token1__poolCount',
  Token1Symbol = 'token1__symbol',
  Token1TotalSupply = 'token1__totalSupply',
  Token1TotalValueLocked = 'token1__totalValueLocked',
  Token1TotalValueLockedUsd = 'token1__totalValueLockedUSD',
  Token1TotalValueLockedUsdUntracked = 'token1__totalValueLockedUSDUntracked',
  Token1TxCount = 'token1__txCount',
  Token1UntrackedVolumeUsd = 'token1__untrackedVolumeUSD',
  Token1Volume = 'token1__volume',
  Token1VolumeUsd = 'token1__volumeUSD',
  Transaction = 'transaction',
  TransactionBlockNumber = 'transaction__blockNumber',
  TransactionGasLimit = 'transaction__gasLimit',
  TransactionGasPrice = 'transaction__gasPrice',
  TransactionId = 'transaction__id',
  TransactionTimestamp = 'transaction__timestamp',
}

export type Collect = {
  __typename?: 'Collect'
  amount0: Scalars['BigDecimal']['output']
  amount1: Scalars['BigDecimal']['output']
  amountUSD?: Maybe<Scalars['BigDecimal']['output']>
  id: Scalars['ID']['output']
  logIndex?: Maybe<Scalars['BigInt']['output']>
  owner?: Maybe<Scalars['Bytes']['output']>
  pool: Pool
  tickLower: Scalars['BigInt']['output']
  tickUpper: Scalars['BigInt']['output']
  timestamp: Scalars['BigInt']['output']
  transaction: Transaction
}

export type Collect_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  amount0?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amountUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amountUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  and?: InputMaybe<Array<InputMaybe<Collect_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  logIndex?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_gt?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_gte?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  logIndex_lt?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_lte?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_not?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<Collect_Filter>>>
  owner?: InputMaybe<Scalars['Bytes']['input']>
  owner_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_gt?: InputMaybe<Scalars['Bytes']['input']>
  owner_gte?: InputMaybe<Scalars['Bytes']['input']>
  owner_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner_lt?: InputMaybe<Scalars['Bytes']['input']>
  owner_lte?: InputMaybe<Scalars['Bytes']['input']>
  owner_not?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  tickLower?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_gt?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_gte?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickLower_lt?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_lte?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_not?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickUpper?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_gt?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_gte?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickUpper_lt?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_lte?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_not?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  transaction?: InputMaybe<Scalars['String']['input']>
  transaction_?: InputMaybe<Transaction_Filter>
  transaction_contains?: InputMaybe<Scalars['String']['input']>
  transaction_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_gt?: InputMaybe<Scalars['String']['input']>
  transaction_gte?: InputMaybe<Scalars['String']['input']>
  transaction_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_lt?: InputMaybe<Scalars['String']['input']>
  transaction_lte?: InputMaybe<Scalars['String']['input']>
  transaction_not?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_not_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
}

export enum Collect_OrderBy {
  Amount0 = 'amount0',
  Amount1 = 'amount1',
  AmountUsd = 'amountUSD',
  Id = 'id',
  LogIndex = 'logIndex',
  Owner = 'owner',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  TickLower = 'tickLower',
  TickUpper = 'tickUpper',
  Timestamp = 'timestamp',
  Transaction = 'transaction',
  TransactionBlockNumber = 'transaction__blockNumber',
  TransactionGasLimit = 'transaction__gasLimit',
  TransactionGasPrice = 'transaction__gasPrice',
  TransactionId = 'transaction__id',
  TransactionTimestamp = 'transaction__timestamp',
}

export type Deposit = {
  __typename?: 'Deposit'
  eternalFarming?: Maybe<Scalars['Bytes']['output']>
  id: Scalars['ID']['output']
  liquidity: Scalars['BigInt']['output']
  owner: Scalars['Bytes']['output']
  pool: Scalars['Bytes']['output']
}

export type Deposit_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Deposit_Filter>>>
  eternalFarming?: InputMaybe<Scalars['Bytes']['input']>
  eternalFarming_contains?: InputMaybe<Scalars['Bytes']['input']>
  eternalFarming_gt?: InputMaybe<Scalars['Bytes']['input']>
  eternalFarming_gte?: InputMaybe<Scalars['Bytes']['input']>
  eternalFarming_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  eternalFarming_lt?: InputMaybe<Scalars['Bytes']['input']>
  eternalFarming_lte?: InputMaybe<Scalars['Bytes']['input']>
  eternalFarming_not?: InputMaybe<Scalars['Bytes']['input']>
  eternalFarming_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  eternalFarming_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  liquidity?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<Deposit_Filter>>>
  owner?: InputMaybe<Scalars['Bytes']['input']>
  owner_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_gt?: InputMaybe<Scalars['Bytes']['input']>
  owner_gte?: InputMaybe<Scalars['Bytes']['input']>
  owner_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner_lt?: InputMaybe<Scalars['Bytes']['input']>
  owner_lte?: InputMaybe<Scalars['Bytes']['input']>
  owner_not?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool?: InputMaybe<Scalars['Bytes']['input']>
  pool_contains?: InputMaybe<Scalars['Bytes']['input']>
  pool_gt?: InputMaybe<Scalars['Bytes']['input']>
  pool_gte?: InputMaybe<Scalars['Bytes']['input']>
  pool_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool_lt?: InputMaybe<Scalars['Bytes']['input']>
  pool_lte?: InputMaybe<Scalars['Bytes']['input']>
  pool_not?: InputMaybe<Scalars['Bytes']['input']>
  pool_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
}

export enum Deposit_OrderBy {
  EternalFarming = 'eternalFarming',
  Id = 'id',
  Liquidity = 'liquidity',
  Owner = 'owner',
  Pool = 'pool',
}

export type Epoch = {
  __typename?: 'Epoch'
  fillTimestamp: Scalars['BigInt']['output']
  filled: Scalars['Boolean']['output']
  id: Scalars['ID']['output']
  pool: Scalars['Bytes']['output']
  totalLiquidity: Scalars['BigInt']['output']
}

export type Epoch_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Epoch_Filter>>>
  fillTimestamp?: InputMaybe<Scalars['BigInt']['input']>
  fillTimestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  fillTimestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  fillTimestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  fillTimestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  fillTimestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  fillTimestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  fillTimestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  filled?: InputMaybe<Scalars['Boolean']['input']>
  filled_in?: InputMaybe<Array<Scalars['Boolean']['input']>>
  filled_not?: InputMaybe<Scalars['Boolean']['input']>
  filled_not_in?: InputMaybe<Array<Scalars['Boolean']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  or?: InputMaybe<Array<InputMaybe<Epoch_Filter>>>
  pool?: InputMaybe<Scalars['Bytes']['input']>
  pool_contains?: InputMaybe<Scalars['Bytes']['input']>
  pool_gt?: InputMaybe<Scalars['Bytes']['input']>
  pool_gte?: InputMaybe<Scalars['Bytes']['input']>
  pool_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool_lt?: InputMaybe<Scalars['Bytes']['input']>
  pool_lte?: InputMaybe<Scalars['Bytes']['input']>
  pool_not?: InputMaybe<Scalars['Bytes']['input']>
  pool_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  totalLiquidity?: InputMaybe<Scalars['BigInt']['input']>
  totalLiquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  totalLiquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  totalLiquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  totalLiquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  totalLiquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  totalLiquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  totalLiquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
}

export enum Epoch_OrderBy {
  FillTimestamp = 'fillTimestamp',
  Filled = 'filled',
  Id = 'id',
  Pool = 'pool',
  TotalLiquidity = 'totalLiquidity',
}

export type EternalFarming = {
  __typename?: 'EternalFarming'
  bonusReward: Scalars['BigInt']['output']
  bonusRewardRate: Scalars['BigInt']['output']
  bonusRewardToken: Scalars['Bytes']['output']
  id: Scalars['ID']['output']
  isDeactivated?: Maybe<Scalars['Boolean']['output']>
  minRangeLength: Scalars['BigInt']['output']
  nonce: Scalars['BigInt']['output']
  pool: Scalars['Bytes']['output']
  reward: Scalars['BigInt']['output']
  rewardRate: Scalars['BigInt']['output']
  rewardToken: Scalars['Bytes']['output']
  virtualPool: Scalars['Bytes']['output']
}

export type EternalFarming_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<EternalFarming_Filter>>>
  bonusReward?: InputMaybe<Scalars['BigInt']['input']>
  bonusRewardRate?: InputMaybe<Scalars['BigInt']['input']>
  bonusRewardRate_gt?: InputMaybe<Scalars['BigInt']['input']>
  bonusRewardRate_gte?: InputMaybe<Scalars['BigInt']['input']>
  bonusRewardRate_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  bonusRewardRate_lt?: InputMaybe<Scalars['BigInt']['input']>
  bonusRewardRate_lte?: InputMaybe<Scalars['BigInt']['input']>
  bonusRewardRate_not?: InputMaybe<Scalars['BigInt']['input']>
  bonusRewardRate_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  bonusRewardToken?: InputMaybe<Scalars['Bytes']['input']>
  bonusRewardToken_contains?: InputMaybe<Scalars['Bytes']['input']>
  bonusRewardToken_gt?: InputMaybe<Scalars['Bytes']['input']>
  bonusRewardToken_gte?: InputMaybe<Scalars['Bytes']['input']>
  bonusRewardToken_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  bonusRewardToken_lt?: InputMaybe<Scalars['Bytes']['input']>
  bonusRewardToken_lte?: InputMaybe<Scalars['Bytes']['input']>
  bonusRewardToken_not?: InputMaybe<Scalars['Bytes']['input']>
  bonusRewardToken_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  bonusRewardToken_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  bonusReward_gt?: InputMaybe<Scalars['BigInt']['input']>
  bonusReward_gte?: InputMaybe<Scalars['BigInt']['input']>
  bonusReward_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  bonusReward_lt?: InputMaybe<Scalars['BigInt']['input']>
  bonusReward_lte?: InputMaybe<Scalars['BigInt']['input']>
  bonusReward_not?: InputMaybe<Scalars['BigInt']['input']>
  bonusReward_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  isDeactivated?: InputMaybe<Scalars['Boolean']['input']>
  isDeactivated_in?: InputMaybe<Array<Scalars['Boolean']['input']>>
  isDeactivated_not?: InputMaybe<Scalars['Boolean']['input']>
  isDeactivated_not_in?: InputMaybe<Array<Scalars['Boolean']['input']>>
  minRangeLength?: InputMaybe<Scalars['BigInt']['input']>
  minRangeLength_gt?: InputMaybe<Scalars['BigInt']['input']>
  minRangeLength_gte?: InputMaybe<Scalars['BigInt']['input']>
  minRangeLength_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  minRangeLength_lt?: InputMaybe<Scalars['BigInt']['input']>
  minRangeLength_lte?: InputMaybe<Scalars['BigInt']['input']>
  minRangeLength_not?: InputMaybe<Scalars['BigInt']['input']>
  minRangeLength_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  nonce?: InputMaybe<Scalars['BigInt']['input']>
  nonce_gt?: InputMaybe<Scalars['BigInt']['input']>
  nonce_gte?: InputMaybe<Scalars['BigInt']['input']>
  nonce_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  nonce_lt?: InputMaybe<Scalars['BigInt']['input']>
  nonce_lte?: InputMaybe<Scalars['BigInt']['input']>
  nonce_not?: InputMaybe<Scalars['BigInt']['input']>
  nonce_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<EternalFarming_Filter>>>
  pool?: InputMaybe<Scalars['Bytes']['input']>
  pool_contains?: InputMaybe<Scalars['Bytes']['input']>
  pool_gt?: InputMaybe<Scalars['Bytes']['input']>
  pool_gte?: InputMaybe<Scalars['Bytes']['input']>
  pool_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool_lt?: InputMaybe<Scalars['Bytes']['input']>
  pool_lte?: InputMaybe<Scalars['Bytes']['input']>
  pool_not?: InputMaybe<Scalars['Bytes']['input']>
  pool_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  reward?: InputMaybe<Scalars['BigInt']['input']>
  rewardRate?: InputMaybe<Scalars['BigInt']['input']>
  rewardRate_gt?: InputMaybe<Scalars['BigInt']['input']>
  rewardRate_gte?: InputMaybe<Scalars['BigInt']['input']>
  rewardRate_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  rewardRate_lt?: InputMaybe<Scalars['BigInt']['input']>
  rewardRate_lte?: InputMaybe<Scalars['BigInt']['input']>
  rewardRate_not?: InputMaybe<Scalars['BigInt']['input']>
  rewardRate_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  rewardToken?: InputMaybe<Scalars['Bytes']['input']>
  rewardToken_contains?: InputMaybe<Scalars['Bytes']['input']>
  rewardToken_gt?: InputMaybe<Scalars['Bytes']['input']>
  rewardToken_gte?: InputMaybe<Scalars['Bytes']['input']>
  rewardToken_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  rewardToken_lt?: InputMaybe<Scalars['Bytes']['input']>
  rewardToken_lte?: InputMaybe<Scalars['Bytes']['input']>
  rewardToken_not?: InputMaybe<Scalars['Bytes']['input']>
  rewardToken_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  rewardToken_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  reward_gt?: InputMaybe<Scalars['BigInt']['input']>
  reward_gte?: InputMaybe<Scalars['BigInt']['input']>
  reward_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  reward_lt?: InputMaybe<Scalars['BigInt']['input']>
  reward_lte?: InputMaybe<Scalars['BigInt']['input']>
  reward_not?: InputMaybe<Scalars['BigInt']['input']>
  reward_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  virtualPool?: InputMaybe<Scalars['Bytes']['input']>
  virtualPool_contains?: InputMaybe<Scalars['Bytes']['input']>
  virtualPool_gt?: InputMaybe<Scalars['Bytes']['input']>
  virtualPool_gte?: InputMaybe<Scalars['Bytes']['input']>
  virtualPool_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  virtualPool_lt?: InputMaybe<Scalars['Bytes']['input']>
  virtualPool_lte?: InputMaybe<Scalars['Bytes']['input']>
  virtualPool_not?: InputMaybe<Scalars['Bytes']['input']>
  virtualPool_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  virtualPool_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
}

export enum EternalFarming_OrderBy {
  BonusReward = 'bonusReward',
  BonusRewardRate = 'bonusRewardRate',
  BonusRewardToken = 'bonusRewardToken',
  Id = 'id',
  IsDeactivated = 'isDeactivated',
  MinRangeLength = 'minRangeLength',
  Nonce = 'nonce',
  Pool = 'pool',
  Reward = 'reward',
  RewardRate = 'rewardRate',
  RewardToken = 'rewardToken',
  VirtualPool = 'virtualPool',
}

export type Factory = {
  __typename?: 'Factory'
  defaultCommunityFee: Scalars['BigInt']['output']
  id: Scalars['ID']['output']
  owner: Scalars['ID']['output']
  poolCount: Scalars['BigInt']['output']
  totalFeesMatic: Scalars['BigDecimal']['output']
  totalFeesUSD: Scalars['BigDecimal']['output']
  totalValueLockedMatic: Scalars['BigDecimal']['output']
  totalValueLockedMaticUntracked: Scalars['BigDecimal']['output']
  totalValueLockedUSD: Scalars['BigDecimal']['output']
  totalValueLockedUSDUntracked: Scalars['BigDecimal']['output']
  totalVolumeMatic: Scalars['BigDecimal']['output']
  totalVolumeUSD: Scalars['BigDecimal']['output']
  txCount: Scalars['BigInt']['output']
  untrackedVolumeUSD: Scalars['BigDecimal']['output']
}

export type Factory_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Factory_Filter>>>
  defaultCommunityFee?: InputMaybe<Scalars['BigInt']['input']>
  defaultCommunityFee_gt?: InputMaybe<Scalars['BigInt']['input']>
  defaultCommunityFee_gte?: InputMaybe<Scalars['BigInt']['input']>
  defaultCommunityFee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  defaultCommunityFee_lt?: InputMaybe<Scalars['BigInt']['input']>
  defaultCommunityFee_lte?: InputMaybe<Scalars['BigInt']['input']>
  defaultCommunityFee_not?: InputMaybe<Scalars['BigInt']['input']>
  defaultCommunityFee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  or?: InputMaybe<Array<InputMaybe<Factory_Filter>>>
  owner?: InputMaybe<Scalars['ID']['input']>
  owner_gt?: InputMaybe<Scalars['ID']['input']>
  owner_gte?: InputMaybe<Scalars['ID']['input']>
  owner_in?: InputMaybe<Array<Scalars['ID']['input']>>
  owner_lt?: InputMaybe<Scalars['ID']['input']>
  owner_lte?: InputMaybe<Scalars['ID']['input']>
  owner_not?: InputMaybe<Scalars['ID']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  poolCount?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  poolCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_not?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  totalFeesMatic?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesMatic_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesMatic_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesMatic_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalFeesMatic_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesMatic_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesMatic_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesMatic_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalFeesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalFeesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalFeesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedMatic?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMaticUntracked?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMaticUntracked_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMaticUntracked_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMaticUntracked_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedMaticUntracked_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMaticUntracked_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMaticUntracked_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMaticUntracked_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedMatic_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedMatic_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSDUntracked_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalVolumeMatic?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeMatic_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeMatic_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeMatic_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalVolumeMatic_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeMatic_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeMatic_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeMatic_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalVolumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalVolumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalVolumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  txCount?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  txCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  untrackedVolumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum Factory_OrderBy {
  DefaultCommunityFee = 'defaultCommunityFee',
  Id = 'id',
  Owner = 'owner',
  PoolCount = 'poolCount',
  TotalFeesMatic = 'totalFeesMatic',
  TotalFeesUsd = 'totalFeesUSD',
  TotalValueLockedMatic = 'totalValueLockedMatic',
  TotalValueLockedMaticUntracked = 'totalValueLockedMaticUntracked',
  TotalValueLockedUsd = 'totalValueLockedUSD',
  TotalValueLockedUsdUntracked = 'totalValueLockedUSDUntracked',
  TotalVolumeMatic = 'totalVolumeMatic',
  TotalVolumeUsd = 'totalVolumeUSD',
  TxCount = 'txCount',
  UntrackedVolumeUsd = 'untrackedVolumeUSD',
}

export type FeeHourData = {
  __typename?: 'FeeHourData'
  changesCount: Scalars['BigInt']['output']
  endFee: Scalars['BigInt']['output']
  fee: Scalars['BigInt']['output']
  id: Scalars['ID']['output']
  maxFee: Scalars['BigInt']['output']
  minFee: Scalars['BigInt']['output']
  pool: Scalars['String']['output']
  startFee: Scalars['BigInt']['output']
  timestamp: Scalars['BigInt']['output']
}

export type FeeHourData_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<FeeHourData_Filter>>>
  changesCount?: InputMaybe<Scalars['BigInt']['input']>
  changesCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  changesCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  changesCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  changesCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  changesCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  changesCount_not?: InputMaybe<Scalars['BigInt']['input']>
  changesCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  endFee?: InputMaybe<Scalars['BigInt']['input']>
  endFee_gt?: InputMaybe<Scalars['BigInt']['input']>
  endFee_gte?: InputMaybe<Scalars['BigInt']['input']>
  endFee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  endFee_lt?: InputMaybe<Scalars['BigInt']['input']>
  endFee_lte?: InputMaybe<Scalars['BigInt']['input']>
  endFee_not?: InputMaybe<Scalars['BigInt']['input']>
  endFee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  fee?: InputMaybe<Scalars['BigInt']['input']>
  fee_gt?: InputMaybe<Scalars['BigInt']['input']>
  fee_gte?: InputMaybe<Scalars['BigInt']['input']>
  fee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  fee_lt?: InputMaybe<Scalars['BigInt']['input']>
  fee_lte?: InputMaybe<Scalars['BigInt']['input']>
  fee_not?: InputMaybe<Scalars['BigInt']['input']>
  fee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  maxFee?: InputMaybe<Scalars['BigInt']['input']>
  maxFee_gt?: InputMaybe<Scalars['BigInt']['input']>
  maxFee_gte?: InputMaybe<Scalars['BigInt']['input']>
  maxFee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  maxFee_lt?: InputMaybe<Scalars['BigInt']['input']>
  maxFee_lte?: InputMaybe<Scalars['BigInt']['input']>
  maxFee_not?: InputMaybe<Scalars['BigInt']['input']>
  maxFee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  minFee?: InputMaybe<Scalars['BigInt']['input']>
  minFee_gt?: InputMaybe<Scalars['BigInt']['input']>
  minFee_gte?: InputMaybe<Scalars['BigInt']['input']>
  minFee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  minFee_lt?: InputMaybe<Scalars['BigInt']['input']>
  minFee_lte?: InputMaybe<Scalars['BigInt']['input']>
  minFee_not?: InputMaybe<Scalars['BigInt']['input']>
  minFee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<FeeHourData_Filter>>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  startFee?: InputMaybe<Scalars['BigInt']['input']>
  startFee_gt?: InputMaybe<Scalars['BigInt']['input']>
  startFee_gte?: InputMaybe<Scalars['BigInt']['input']>
  startFee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  startFee_lt?: InputMaybe<Scalars['BigInt']['input']>
  startFee_lte?: InputMaybe<Scalars['BigInt']['input']>
  startFee_not?: InputMaybe<Scalars['BigInt']['input']>
  startFee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
}

export enum FeeHourData_OrderBy {
  ChangesCount = 'changesCount',
  EndFee = 'endFee',
  Fee = 'fee',
  Id = 'id',
  MaxFee = 'maxFee',
  MinFee = 'minFee',
  Pool = 'pool',
  StartFee = 'startFee',
  Timestamp = 'timestamp',
}

export type Flash = {
  __typename?: 'Flash'
  amount0: Scalars['BigDecimal']['output']
  amount0Paid: Scalars['BigDecimal']['output']
  amount1: Scalars['BigDecimal']['output']
  amount1Paid: Scalars['BigDecimal']['output']
  amountUSD: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  logIndex?: Maybe<Scalars['BigInt']['output']>
  pool: Pool
  recipient: Scalars['Bytes']['output']
  sender: Scalars['Bytes']['output']
  timestamp: Scalars['BigInt']['output']
  transaction: Transaction
}

export type Flash_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  amount0?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0Paid?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0Paid_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0Paid_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0Paid_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount0Paid_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0Paid_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0Paid_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0Paid_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1Paid?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1Paid_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1Paid_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1Paid_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1Paid_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1Paid_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1Paid_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1Paid_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amountUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amountUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  and?: InputMaybe<Array<InputMaybe<Flash_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  logIndex?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_gt?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_gte?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  logIndex_lt?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_lte?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_not?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<Flash_Filter>>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  recipient?: InputMaybe<Scalars['Bytes']['input']>
  recipient_contains?: InputMaybe<Scalars['Bytes']['input']>
  recipient_gt?: InputMaybe<Scalars['Bytes']['input']>
  recipient_gte?: InputMaybe<Scalars['Bytes']['input']>
  recipient_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  recipient_lt?: InputMaybe<Scalars['Bytes']['input']>
  recipient_lte?: InputMaybe<Scalars['Bytes']['input']>
  recipient_not?: InputMaybe<Scalars['Bytes']['input']>
  recipient_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  recipient_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  sender?: InputMaybe<Scalars['Bytes']['input']>
  sender_contains?: InputMaybe<Scalars['Bytes']['input']>
  sender_gt?: InputMaybe<Scalars['Bytes']['input']>
  sender_gte?: InputMaybe<Scalars['Bytes']['input']>
  sender_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  sender_lt?: InputMaybe<Scalars['Bytes']['input']>
  sender_lte?: InputMaybe<Scalars['Bytes']['input']>
  sender_not?: InputMaybe<Scalars['Bytes']['input']>
  sender_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  sender_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  timestamp?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  transaction?: InputMaybe<Scalars['String']['input']>
  transaction_?: InputMaybe<Transaction_Filter>
  transaction_contains?: InputMaybe<Scalars['String']['input']>
  transaction_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_gt?: InputMaybe<Scalars['String']['input']>
  transaction_gte?: InputMaybe<Scalars['String']['input']>
  transaction_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_lt?: InputMaybe<Scalars['String']['input']>
  transaction_lte?: InputMaybe<Scalars['String']['input']>
  transaction_not?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_not_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
}

export enum Flash_OrderBy {
  Amount0 = 'amount0',
  Amount0Paid = 'amount0Paid',
  Amount1 = 'amount1',
  Amount1Paid = 'amount1Paid',
  AmountUsd = 'amountUSD',
  Id = 'id',
  LogIndex = 'logIndex',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  Recipient = 'recipient',
  Sender = 'sender',
  Timestamp = 'timestamp',
  Transaction = 'transaction',
  TransactionBlockNumber = 'transaction__blockNumber',
  TransactionGasLimit = 'transaction__gasLimit',
  TransactionGasPrice = 'transaction__gasPrice',
  TransactionId = 'transaction__id',
  TransactionTimestamp = 'transaction__timestamp',
}

export type LimitOrder = {
  __typename?: 'LimitOrder'
  closeTimestamp: Scalars['BigInt']['output']
  epoch: Epoch
  id: Scalars['ID']['output']
  initialLiquidity: Scalars['BigInt']['output']
  killed: Scalars['Boolean']['output']
  killedLiquidity: Scalars['BigInt']['output']
  liquidity: Scalars['BigInt']['output']
  owner: Scalars['Bytes']['output']
  placeTimestamp: Scalars['BigInt']['output']
  pool: Scalars['Bytes']['output']
  tickLower: Scalars['BigInt']['output']
  tickUpper: Scalars['BigInt']['output']
  zeroToOne: Scalars['Boolean']['output']
}

export type LimitOrder_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<LimitOrder_Filter>>>
  closeTimestamp?: InputMaybe<Scalars['BigInt']['input']>
  closeTimestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  closeTimestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  closeTimestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  closeTimestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  closeTimestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  closeTimestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  closeTimestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  epoch?: InputMaybe<Scalars['String']['input']>
  epoch_?: InputMaybe<Epoch_Filter>
  epoch_contains?: InputMaybe<Scalars['String']['input']>
  epoch_contains_nocase?: InputMaybe<Scalars['String']['input']>
  epoch_ends_with?: InputMaybe<Scalars['String']['input']>
  epoch_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  epoch_gt?: InputMaybe<Scalars['String']['input']>
  epoch_gte?: InputMaybe<Scalars['String']['input']>
  epoch_in?: InputMaybe<Array<Scalars['String']['input']>>
  epoch_lt?: InputMaybe<Scalars['String']['input']>
  epoch_lte?: InputMaybe<Scalars['String']['input']>
  epoch_not?: InputMaybe<Scalars['String']['input']>
  epoch_not_contains?: InputMaybe<Scalars['String']['input']>
  epoch_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  epoch_not_ends_with?: InputMaybe<Scalars['String']['input']>
  epoch_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  epoch_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  epoch_not_starts_with?: InputMaybe<Scalars['String']['input']>
  epoch_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  epoch_starts_with?: InputMaybe<Scalars['String']['input']>
  epoch_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  initialLiquidity?: InputMaybe<Scalars['BigInt']['input']>
  initialLiquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  initialLiquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  initialLiquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  initialLiquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  initialLiquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  initialLiquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  initialLiquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  killed?: InputMaybe<Scalars['Boolean']['input']>
  killedLiquidity?: InputMaybe<Scalars['BigInt']['input']>
  killedLiquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  killedLiquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  killedLiquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  killedLiquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  killedLiquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  killedLiquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  killedLiquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  killed_in?: InputMaybe<Array<Scalars['Boolean']['input']>>
  killed_not?: InputMaybe<Scalars['Boolean']['input']>
  killed_not_in?: InputMaybe<Array<Scalars['Boolean']['input']>>
  liquidity?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<LimitOrder_Filter>>>
  owner?: InputMaybe<Scalars['Bytes']['input']>
  owner_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_gt?: InputMaybe<Scalars['Bytes']['input']>
  owner_gte?: InputMaybe<Scalars['Bytes']['input']>
  owner_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner_lt?: InputMaybe<Scalars['Bytes']['input']>
  owner_lte?: InputMaybe<Scalars['Bytes']['input']>
  owner_not?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  placeTimestamp?: InputMaybe<Scalars['BigInt']['input']>
  placeTimestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  placeTimestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  placeTimestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  placeTimestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  placeTimestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  placeTimestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  placeTimestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  pool?: InputMaybe<Scalars['Bytes']['input']>
  pool_contains?: InputMaybe<Scalars['Bytes']['input']>
  pool_gt?: InputMaybe<Scalars['Bytes']['input']>
  pool_gte?: InputMaybe<Scalars['Bytes']['input']>
  pool_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool_lt?: InputMaybe<Scalars['Bytes']['input']>
  pool_lte?: InputMaybe<Scalars['Bytes']['input']>
  pool_not?: InputMaybe<Scalars['Bytes']['input']>
  pool_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  tickLower?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_gt?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_gte?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickLower_lt?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_lte?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_not?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickUpper?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_gt?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_gte?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickUpper_lt?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_lte?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_not?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  zeroToOne?: InputMaybe<Scalars['Boolean']['input']>
  zeroToOne_in?: InputMaybe<Array<Scalars['Boolean']['input']>>
  zeroToOne_not?: InputMaybe<Scalars['Boolean']['input']>
  zeroToOne_not_in?: InputMaybe<Array<Scalars['Boolean']['input']>>
}

export enum LimitOrder_OrderBy {
  CloseTimestamp = 'closeTimestamp',
  Epoch = 'epoch',
  EpochFillTimestamp = 'epoch__fillTimestamp',
  EpochFilled = 'epoch__filled',
  EpochId = 'epoch__id',
  EpochPool = 'epoch__pool',
  EpochTotalLiquidity = 'epoch__totalLiquidity',
  Id = 'id',
  InitialLiquidity = 'initialLiquidity',
  Killed = 'killed',
  KilledLiquidity = 'killedLiquidity',
  Liquidity = 'liquidity',
  Owner = 'owner',
  PlaceTimestamp = 'placeTimestamp',
  Pool = 'pool',
  TickLower = 'tickLower',
  TickUpper = 'tickUpper',
  ZeroToOne = 'zeroToOne',
}

export type Mint = {
  __typename?: 'Mint'
  amount: Scalars['BigInt']['output']
  amount0: Scalars['BigDecimal']['output']
  amount1: Scalars['BigDecimal']['output']
  amountUSD?: Maybe<Scalars['BigDecimal']['output']>
  id: Scalars['ID']['output']
  logIndex?: Maybe<Scalars['BigInt']['output']>
  origin: Scalars['Bytes']['output']
  owner: Scalars['Bytes']['output']
  pool: Pool
  sender?: Maybe<Scalars['Bytes']['output']>
  tickLower: Scalars['BigInt']['output']
  tickUpper: Scalars['BigInt']['output']
  timestamp: Scalars['BigInt']['output']
  token0: Token
  token1: Token
  transaction: Transaction
}

export type Mint_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  amount?: InputMaybe<Scalars['BigInt']['input']>
  amount0?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amountUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amountUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount_gt?: InputMaybe<Scalars['BigInt']['input']>
  amount_gte?: InputMaybe<Scalars['BigInt']['input']>
  amount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  amount_lt?: InputMaybe<Scalars['BigInt']['input']>
  amount_lte?: InputMaybe<Scalars['BigInt']['input']>
  amount_not?: InputMaybe<Scalars['BigInt']['input']>
  amount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  and?: InputMaybe<Array<InputMaybe<Mint_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  logIndex?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_gt?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_gte?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  logIndex_lt?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_lte?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_not?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<Mint_Filter>>>
  origin?: InputMaybe<Scalars['Bytes']['input']>
  origin_contains?: InputMaybe<Scalars['Bytes']['input']>
  origin_gt?: InputMaybe<Scalars['Bytes']['input']>
  origin_gte?: InputMaybe<Scalars['Bytes']['input']>
  origin_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  origin_lt?: InputMaybe<Scalars['Bytes']['input']>
  origin_lte?: InputMaybe<Scalars['Bytes']['input']>
  origin_not?: InputMaybe<Scalars['Bytes']['input']>
  origin_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  origin_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner?: InputMaybe<Scalars['Bytes']['input']>
  owner_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_gt?: InputMaybe<Scalars['Bytes']['input']>
  owner_gte?: InputMaybe<Scalars['Bytes']['input']>
  owner_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner_lt?: InputMaybe<Scalars['Bytes']['input']>
  owner_lte?: InputMaybe<Scalars['Bytes']['input']>
  owner_not?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  sender?: InputMaybe<Scalars['Bytes']['input']>
  sender_contains?: InputMaybe<Scalars['Bytes']['input']>
  sender_gt?: InputMaybe<Scalars['Bytes']['input']>
  sender_gte?: InputMaybe<Scalars['Bytes']['input']>
  sender_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  sender_lt?: InputMaybe<Scalars['Bytes']['input']>
  sender_lte?: InputMaybe<Scalars['Bytes']['input']>
  sender_not?: InputMaybe<Scalars['Bytes']['input']>
  sender_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  sender_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  tickLower?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_gt?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_gte?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickLower_lt?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_lte?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_not?: InputMaybe<Scalars['BigInt']['input']>
  tickLower_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickUpper?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_gt?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_gte?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickUpper_lt?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_lte?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_not?: InputMaybe<Scalars['BigInt']['input']>
  tickUpper_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  token0?: InputMaybe<Scalars['String']['input']>
  token0_?: InputMaybe<Token_Filter>
  token0_contains?: InputMaybe<Scalars['String']['input']>
  token0_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token0_ends_with?: InputMaybe<Scalars['String']['input']>
  token0_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_gt?: InputMaybe<Scalars['String']['input']>
  token0_gte?: InputMaybe<Scalars['String']['input']>
  token0_in?: InputMaybe<Array<Scalars['String']['input']>>
  token0_lt?: InputMaybe<Scalars['String']['input']>
  token0_lte?: InputMaybe<Scalars['String']['input']>
  token0_not?: InputMaybe<Scalars['String']['input']>
  token0_not_contains?: InputMaybe<Scalars['String']['input']>
  token0_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token0_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token0_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token0_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token0_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_starts_with?: InputMaybe<Scalars['String']['input']>
  token0_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1?: InputMaybe<Scalars['String']['input']>
  token1_?: InputMaybe<Token_Filter>
  token1_contains?: InputMaybe<Scalars['String']['input']>
  token1_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token1_ends_with?: InputMaybe<Scalars['String']['input']>
  token1_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_gt?: InputMaybe<Scalars['String']['input']>
  token1_gte?: InputMaybe<Scalars['String']['input']>
  token1_in?: InputMaybe<Array<Scalars['String']['input']>>
  token1_lt?: InputMaybe<Scalars['String']['input']>
  token1_lte?: InputMaybe<Scalars['String']['input']>
  token1_not?: InputMaybe<Scalars['String']['input']>
  token1_not_contains?: InputMaybe<Scalars['String']['input']>
  token1_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token1_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token1_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token1_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token1_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_starts_with?: InputMaybe<Scalars['String']['input']>
  token1_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction?: InputMaybe<Scalars['String']['input']>
  transaction_?: InputMaybe<Transaction_Filter>
  transaction_contains?: InputMaybe<Scalars['String']['input']>
  transaction_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_gt?: InputMaybe<Scalars['String']['input']>
  transaction_gte?: InputMaybe<Scalars['String']['input']>
  transaction_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_lt?: InputMaybe<Scalars['String']['input']>
  transaction_lte?: InputMaybe<Scalars['String']['input']>
  transaction_not?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_not_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
}

export enum Mint_OrderBy {
  Amount = 'amount',
  Amount0 = 'amount0',
  Amount1 = 'amount1',
  AmountUsd = 'amountUSD',
  Id = 'id',
  LogIndex = 'logIndex',
  Origin = 'origin',
  Owner = 'owner',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  Sender = 'sender',
  TickLower = 'tickLower',
  TickUpper = 'tickUpper',
  Timestamp = 'timestamp',
  Token0 = 'token0',
  Token0Decimals = 'token0__decimals',
  Token0DerivedMatic = 'token0__derivedMatic',
  Token0FeesUsd = 'token0__feesUSD',
  Token0Id = 'token0__id',
  Token0Name = 'token0__name',
  Token0PoolCount = 'token0__poolCount',
  Token0Symbol = 'token0__symbol',
  Token0TotalSupply = 'token0__totalSupply',
  Token0TotalValueLocked = 'token0__totalValueLocked',
  Token0TotalValueLockedUsd = 'token0__totalValueLockedUSD',
  Token0TotalValueLockedUsdUntracked = 'token0__totalValueLockedUSDUntracked',
  Token0TxCount = 'token0__txCount',
  Token0UntrackedVolumeUsd = 'token0__untrackedVolumeUSD',
  Token0Volume = 'token0__volume',
  Token0VolumeUsd = 'token0__volumeUSD',
  Token1 = 'token1',
  Token1Decimals = 'token1__decimals',
  Token1DerivedMatic = 'token1__derivedMatic',
  Token1FeesUsd = 'token1__feesUSD',
  Token1Id = 'token1__id',
  Token1Name = 'token1__name',
  Token1PoolCount = 'token1__poolCount',
  Token1Symbol = 'token1__symbol',
  Token1TotalSupply = 'token1__totalSupply',
  Token1TotalValueLocked = 'token1__totalValueLocked',
  Token1TotalValueLockedUsd = 'token1__totalValueLockedUSD',
  Token1TotalValueLockedUsdUntracked = 'token1__totalValueLockedUSDUntracked',
  Token1TxCount = 'token1__txCount',
  Token1UntrackedVolumeUsd = 'token1__untrackedVolumeUSD',
  Token1Volume = 'token1__volume',
  Token1VolumeUsd = 'token1__volumeUSD',
  Transaction = 'transaction',
  TransactionBlockNumber = 'transaction__blockNumber',
  TransactionGasLimit = 'transaction__gasLimit',
  TransactionGasPrice = 'transaction__gasPrice',
  TransactionId = 'transaction__id',
  TransactionTimestamp = 'transaction__timestamp',
}

/** Defines the order direction, either ascending or descending */
export enum OrderDirection {
  Asc = 'asc',
  Desc = 'desc',
}

export type Plugin = {
  __typename?: 'Plugin'
  collectedFeesToken0: Scalars['BigDecimal']['output']
  collectedFeesToken1: Scalars['BigDecimal']['output']
  collectedFeesUSD: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  pool: Pool
}

export type Plugin_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Plugin_Filter>>>
  collectedFeesToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  or?: InputMaybe<Array<InputMaybe<Plugin_Filter>>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
}

export enum Plugin_OrderBy {
  CollectedFeesToken0 = 'collectedFeesToken0',
  CollectedFeesToken1 = 'collectedFeesToken1',
  CollectedFeesUsd = 'collectedFeesUSD',
  Id = 'id',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
}

export type Pool = {
  __typename?: 'Pool'
  burns: Array<Burn>
  collectedFeesToken0: Scalars['BigDecimal']['output']
  collectedFeesToken1: Scalars['BigDecimal']['output']
  collectedFeesUSD: Scalars['BigDecimal']['output']
  collects: Array<Collect>
  communityFee: Scalars['BigInt']['output']
  createdAtBlockNumber: Scalars['BigInt']['output']
  createdAtTimestamp: Scalars['BigInt']['output']
  deployer: Scalars['Bytes']['output']
  fee: Scalars['BigInt']['output']
  feesToken0: Scalars['BigDecimal']['output']
  feesToken1: Scalars['BigDecimal']['output']
  feesUSD: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  lastMintIndex: Scalars['BigInt']['output']
  liquidity: Scalars['BigInt']['output']
  liquidityProviderCount: Scalars['BigInt']['output']
  mints: Array<Mint>
  observationIndex: Scalars['BigInt']['output']
  plugin: Scalars['Bytes']['output']
  pluginConfig: Scalars['Int']['output']
  poolDayData: Array<PoolDayData>
  poolHourData: Array<PoolHourData>
  sqrtPrice: Scalars['BigInt']['output']
  swaps: Array<Swap>
  tick: Scalars['BigInt']['output']
  tickSpacing: Scalars['BigInt']['output']
  ticks: Array<Tick>
  token0: Token
  token0Price: Scalars['BigDecimal']['output']
  token1: Token
  token1Price: Scalars['BigDecimal']['output']
  totalValueLockedMatic: Scalars['BigDecimal']['output']
  totalValueLockedToken0: Scalars['BigDecimal']['output']
  totalValueLockedToken1: Scalars['BigDecimal']['output']
  totalValueLockedUSD: Scalars['BigDecimal']['output']
  totalValueLockedUSDUntracked: Scalars['BigDecimal']['output']
  txCount: Scalars['BigInt']['output']
  untrackedFeesUSD: Scalars['BigDecimal']['output']
  untrackedVolumeUSD: Scalars['BigDecimal']['output']
  volumeToken0: Scalars['BigDecimal']['output']
  volumeToken1: Scalars['BigDecimal']['output']
  volumeUSD: Scalars['BigDecimal']['output']
}

export type PoolBurnsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Burn_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Burn_Filter>
}

export type PoolCollectsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Collect_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Collect_Filter>
}

export type PoolMintsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Mint_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Mint_Filter>
}

export type PoolPoolDayDataArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PoolDayData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<PoolDayData_Filter>
}

export type PoolPoolHourDataArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PoolHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<PoolHourData_Filter>
}

export type PoolSwapsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Swap_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Swap_Filter>
}

export type PoolTicksArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Tick_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Tick_Filter>
}

export type PoolDayData = {
  __typename?: 'PoolDayData'
  close: Scalars['BigDecimal']['output']
  date: Scalars['Int']['output']
  feesToken0: Scalars['BigDecimal']['output']
  feesToken1: Scalars['BigDecimal']['output']
  feesUSD: Scalars['BigDecimal']['output']
  high: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  liquidity: Scalars['BigInt']['output']
  low: Scalars['BigDecimal']['output']
  open: Scalars['BigDecimal']['output']
  pool: Pool
  sqrtPrice: Scalars['BigInt']['output']
  tick?: Maybe<Scalars['BigInt']['output']>
  token0Price: Scalars['BigDecimal']['output']
  token1Price: Scalars['BigDecimal']['output']
  tvlUSD: Scalars['BigDecimal']['output']
  txCount: Scalars['BigInt']['output']
  untrackedVolumeUSD: Scalars['BigDecimal']['output']
  volumeToken0: Scalars['BigDecimal']['output']
  volumeToken1: Scalars['BigDecimal']['output']
  volumeUSD: Scalars['BigDecimal']['output']
}

export type PoolDayData_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<PoolDayData_Filter>>>
  close?: InputMaybe<Scalars['BigDecimal']['input']>
  close_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  close_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  close_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  close_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  close_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  close_not?: InputMaybe<Scalars['BigDecimal']['input']>
  close_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  date?: InputMaybe<Scalars['Int']['input']>
  date_gt?: InputMaybe<Scalars['Int']['input']>
  date_gte?: InputMaybe<Scalars['Int']['input']>
  date_in?: InputMaybe<Array<Scalars['Int']['input']>>
  date_lt?: InputMaybe<Scalars['Int']['input']>
  date_lte?: InputMaybe<Scalars['Int']['input']>
  date_not?: InputMaybe<Scalars['Int']['input']>
  date_not_in?: InputMaybe<Array<Scalars['Int']['input']>>
  feesToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  high?: InputMaybe<Scalars['BigDecimal']['input']>
  high_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  high_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  high_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  high_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  high_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  high_not?: InputMaybe<Scalars['BigDecimal']['input']>
  high_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  liquidity?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  low?: InputMaybe<Scalars['BigDecimal']['input']>
  low_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  low_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  low_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  low_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  low_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  low_not?: InputMaybe<Scalars['BigDecimal']['input']>
  low_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  open?: InputMaybe<Scalars['BigDecimal']['input']>
  open_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  open_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  open_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  open_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  open_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  open_not?: InputMaybe<Scalars['BigDecimal']['input']>
  open_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  or?: InputMaybe<Array<InputMaybe<PoolDayData_Filter>>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  sqrtPrice?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_gt?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_gte?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  sqrtPrice_lt?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_lte?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_not?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tick?: InputMaybe<Scalars['BigInt']['input']>
  tick_gt?: InputMaybe<Scalars['BigInt']['input']>
  tick_gte?: InputMaybe<Scalars['BigInt']['input']>
  tick_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tick_lt?: InputMaybe<Scalars['BigInt']['input']>
  tick_lte?: InputMaybe<Scalars['BigInt']['input']>
  tick_not?: InputMaybe<Scalars['BigInt']['input']>
  tick_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  token0Price?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token0Price_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_not?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token1Price?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token1Price_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_not?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  tvlUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  tvlUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  txCount?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  txCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  untrackedVolumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum PoolDayData_OrderBy {
  Close = 'close',
  Date = 'date',
  FeesToken0 = 'feesToken0',
  FeesToken1 = 'feesToken1',
  FeesUsd = 'feesUSD',
  High = 'high',
  Id = 'id',
  Liquidity = 'liquidity',
  Low = 'low',
  Open = 'open',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  SqrtPrice = 'sqrtPrice',
  Tick = 'tick',
  Token0Price = 'token0Price',
  Token1Price = 'token1Price',
  TvlUsd = 'tvlUSD',
  TxCount = 'txCount',
  UntrackedVolumeUsd = 'untrackedVolumeUSD',
  VolumeToken0 = 'volumeToken0',
  VolumeToken1 = 'volumeToken1',
  VolumeUsd = 'volumeUSD',
}

export type PoolFeeData = {
  __typename?: 'PoolFeeData'
  fee: Scalars['BigInt']['output']
  id: Scalars['ID']['output']
  pool?: Maybe<Scalars['String']['output']>
  timestamp: Scalars['BigInt']['output']
}

export type PoolFeeData_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<PoolFeeData_Filter>>>
  fee?: InputMaybe<Scalars['BigInt']['input']>
  fee_gt?: InputMaybe<Scalars['BigInt']['input']>
  fee_gte?: InputMaybe<Scalars['BigInt']['input']>
  fee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  fee_lt?: InputMaybe<Scalars['BigInt']['input']>
  fee_lte?: InputMaybe<Scalars['BigInt']['input']>
  fee_not?: InputMaybe<Scalars['BigInt']['input']>
  fee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  or?: InputMaybe<Array<InputMaybe<PoolFeeData_Filter>>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  timestamp?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
}

export enum PoolFeeData_OrderBy {
  Fee = 'fee',
  Id = 'id',
  Pool = 'pool',
  Timestamp = 'timestamp',
}

export type PoolHourData = {
  __typename?: 'PoolHourData'
  close: Scalars['BigDecimal']['output']
  feesUSD: Scalars['BigDecimal']['output']
  high: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  liquidity: Scalars['BigInt']['output']
  low: Scalars['BigDecimal']['output']
  open: Scalars['BigDecimal']['output']
  periodStartUnix: Scalars['Int']['output']
  pool: Pool
  sqrtPrice: Scalars['BigInt']['output']
  tick?: Maybe<Scalars['BigInt']['output']>
  token0Price: Scalars['BigDecimal']['output']
  token1Price: Scalars['BigDecimal']['output']
  tvlUSD: Scalars['BigDecimal']['output']
  txCount: Scalars['BigInt']['output']
  untrackedVolumeUSD: Scalars['BigDecimal']['output']
  volumeToken0: Scalars['BigDecimal']['output']
  volumeToken1: Scalars['BigDecimal']['output']
  volumeUSD: Scalars['BigDecimal']['output']
}

export type PoolHourData_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<PoolHourData_Filter>>>
  close?: InputMaybe<Scalars['BigDecimal']['input']>
  close_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  close_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  close_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  close_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  close_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  close_not?: InputMaybe<Scalars['BigDecimal']['input']>
  close_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  high?: InputMaybe<Scalars['BigDecimal']['input']>
  high_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  high_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  high_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  high_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  high_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  high_not?: InputMaybe<Scalars['BigDecimal']['input']>
  high_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  liquidity?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  low?: InputMaybe<Scalars['BigDecimal']['input']>
  low_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  low_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  low_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  low_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  low_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  low_not?: InputMaybe<Scalars['BigDecimal']['input']>
  low_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  open?: InputMaybe<Scalars['BigDecimal']['input']>
  open_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  open_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  open_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  open_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  open_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  open_not?: InputMaybe<Scalars['BigDecimal']['input']>
  open_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  or?: InputMaybe<Array<InputMaybe<PoolHourData_Filter>>>
  periodStartUnix?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_gt?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_gte?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_in?: InputMaybe<Array<Scalars['Int']['input']>>
  periodStartUnix_lt?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_lte?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_not?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_not_in?: InputMaybe<Array<Scalars['Int']['input']>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  sqrtPrice?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_gt?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_gte?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  sqrtPrice_lt?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_lte?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_not?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tick?: InputMaybe<Scalars['BigInt']['input']>
  tick_gt?: InputMaybe<Scalars['BigInt']['input']>
  tick_gte?: InputMaybe<Scalars['BigInt']['input']>
  tick_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tick_lt?: InputMaybe<Scalars['BigInt']['input']>
  tick_lte?: InputMaybe<Scalars['BigInt']['input']>
  tick_not?: InputMaybe<Scalars['BigInt']['input']>
  tick_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  token0Price?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token0Price_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_not?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token1Price?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token1Price_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_not?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  tvlUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  tvlUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  tvlUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  txCount?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  txCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  untrackedVolumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum PoolHourData_OrderBy {
  Close = 'close',
  FeesUsd = 'feesUSD',
  High = 'high',
  Id = 'id',
  Liquidity = 'liquidity',
  Low = 'low',
  Open = 'open',
  PeriodStartUnix = 'periodStartUnix',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  SqrtPrice = 'sqrtPrice',
  Tick = 'tick',
  Token0Price = 'token0Price',
  Token1Price = 'token1Price',
  TvlUsd = 'tvlUSD',
  TxCount = 'txCount',
  UntrackedVolumeUsd = 'untrackedVolumeUSD',
  VolumeToken0 = 'volumeToken0',
  VolumeToken1 = 'volumeToken1',
  VolumeUsd = 'volumeUSD',
}

export type PoolPosition = {
  __typename?: 'PoolPosition'
  id: Scalars['ID']['output']
  liquidity: Scalars['BigInt']['output']
  lowerTick: Tick
  owner: Scalars['Bytes']['output']
  pool: Pool
  upperTick: Tick
}

export type PoolPosition_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<PoolPosition_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  liquidity?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  lowerTick?: InputMaybe<Scalars['String']['input']>
  lowerTick_?: InputMaybe<Tick_Filter>
  lowerTick_contains?: InputMaybe<Scalars['String']['input']>
  lowerTick_contains_nocase?: InputMaybe<Scalars['String']['input']>
  lowerTick_ends_with?: InputMaybe<Scalars['String']['input']>
  lowerTick_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  lowerTick_gt?: InputMaybe<Scalars['String']['input']>
  lowerTick_gte?: InputMaybe<Scalars['String']['input']>
  lowerTick_in?: InputMaybe<Array<Scalars['String']['input']>>
  lowerTick_lt?: InputMaybe<Scalars['String']['input']>
  lowerTick_lte?: InputMaybe<Scalars['String']['input']>
  lowerTick_not?: InputMaybe<Scalars['String']['input']>
  lowerTick_not_contains?: InputMaybe<Scalars['String']['input']>
  lowerTick_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  lowerTick_not_ends_with?: InputMaybe<Scalars['String']['input']>
  lowerTick_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  lowerTick_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  lowerTick_not_starts_with?: InputMaybe<Scalars['String']['input']>
  lowerTick_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  lowerTick_starts_with?: InputMaybe<Scalars['String']['input']>
  lowerTick_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  or?: InputMaybe<Array<InputMaybe<PoolPosition_Filter>>>
  owner?: InputMaybe<Scalars['Bytes']['input']>
  owner_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_gt?: InputMaybe<Scalars['Bytes']['input']>
  owner_gte?: InputMaybe<Scalars['Bytes']['input']>
  owner_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner_lt?: InputMaybe<Scalars['Bytes']['input']>
  owner_lte?: InputMaybe<Scalars['Bytes']['input']>
  owner_not?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  upperTick?: InputMaybe<Scalars['String']['input']>
  upperTick_?: InputMaybe<Tick_Filter>
  upperTick_contains?: InputMaybe<Scalars['String']['input']>
  upperTick_contains_nocase?: InputMaybe<Scalars['String']['input']>
  upperTick_ends_with?: InputMaybe<Scalars['String']['input']>
  upperTick_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  upperTick_gt?: InputMaybe<Scalars['String']['input']>
  upperTick_gte?: InputMaybe<Scalars['String']['input']>
  upperTick_in?: InputMaybe<Array<Scalars['String']['input']>>
  upperTick_lt?: InputMaybe<Scalars['String']['input']>
  upperTick_lte?: InputMaybe<Scalars['String']['input']>
  upperTick_not?: InputMaybe<Scalars['String']['input']>
  upperTick_not_contains?: InputMaybe<Scalars['String']['input']>
  upperTick_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  upperTick_not_ends_with?: InputMaybe<Scalars['String']['input']>
  upperTick_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  upperTick_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  upperTick_not_starts_with?: InputMaybe<Scalars['String']['input']>
  upperTick_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  upperTick_starts_with?: InputMaybe<Scalars['String']['input']>
  upperTick_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
}

export enum PoolPosition_OrderBy {
  Id = 'id',
  Liquidity = 'liquidity',
  LowerTick = 'lowerTick',
  LowerTickCollectedFeesToken0 = 'lowerTick__collectedFeesToken0',
  LowerTickCollectedFeesToken1 = 'lowerTick__collectedFeesToken1',
  LowerTickCollectedFeesUsd = 'lowerTick__collectedFeesUSD',
  LowerTickCreatedAtBlockNumber = 'lowerTick__createdAtBlockNumber',
  LowerTickCreatedAtTimestamp = 'lowerTick__createdAtTimestamp',
  LowerTickFeesUsd = 'lowerTick__feesUSD',
  LowerTickId = 'lowerTick__id',
  LowerTickLiquidityGross = 'lowerTick__liquidityGross',
  LowerTickLiquidityNet = 'lowerTick__liquidityNet',
  LowerTickLiquidityProviderCount = 'lowerTick__liquidityProviderCount',
  LowerTickPoolAddress = 'lowerTick__poolAddress',
  LowerTickPrice0 = 'lowerTick__price0',
  LowerTickPrice1 = 'lowerTick__price1',
  LowerTickTickIdx = 'lowerTick__tickIdx',
  LowerTickUntrackedVolumeUsd = 'lowerTick__untrackedVolumeUSD',
  LowerTickVolumeToken0 = 'lowerTick__volumeToken0',
  LowerTickVolumeToken1 = 'lowerTick__volumeToken1',
  LowerTickVolumeUsd = 'lowerTick__volumeUSD',
  Owner = 'owner',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  UpperTick = 'upperTick',
  UpperTickCollectedFeesToken0 = 'upperTick__collectedFeesToken0',
  UpperTickCollectedFeesToken1 = 'upperTick__collectedFeesToken1',
  UpperTickCollectedFeesUsd = 'upperTick__collectedFeesUSD',
  UpperTickCreatedAtBlockNumber = 'upperTick__createdAtBlockNumber',
  UpperTickCreatedAtTimestamp = 'upperTick__createdAtTimestamp',
  UpperTickFeesUsd = 'upperTick__feesUSD',
  UpperTickId = 'upperTick__id',
  UpperTickLiquidityGross = 'upperTick__liquidityGross',
  UpperTickLiquidityNet = 'upperTick__liquidityNet',
  UpperTickLiquidityProviderCount = 'upperTick__liquidityProviderCount',
  UpperTickPoolAddress = 'upperTick__poolAddress',
  UpperTickPrice0 = 'upperTick__price0',
  UpperTickPrice1 = 'upperTick__price1',
  UpperTickTickIdx = 'upperTick__tickIdx',
  UpperTickUntrackedVolumeUsd = 'upperTick__untrackedVolumeUSD',
  UpperTickVolumeToken0 = 'upperTick__volumeToken0',
  UpperTickVolumeToken1 = 'upperTick__volumeToken1',
  UpperTickVolumeUsd = 'upperTick__volumeUSD',
}

export type Pool_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Pool_Filter>>>
  burns_?: InputMaybe<Burn_Filter>
  collectedFeesToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collects_?: InputMaybe<Collect_Filter>
  communityFee?: InputMaybe<Scalars['BigInt']['input']>
  communityFee_gt?: InputMaybe<Scalars['BigInt']['input']>
  communityFee_gte?: InputMaybe<Scalars['BigInt']['input']>
  communityFee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  communityFee_lt?: InputMaybe<Scalars['BigInt']['input']>
  communityFee_lte?: InputMaybe<Scalars['BigInt']['input']>
  communityFee_not?: InputMaybe<Scalars['BigInt']['input']>
  communityFee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  createdAtBlockNumber?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_gt?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_gte?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  createdAtBlockNumber_lt?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_lte?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_not?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  createdAtTimestamp?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  createdAtTimestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  deployer?: InputMaybe<Scalars['Bytes']['input']>
  deployer_contains?: InputMaybe<Scalars['Bytes']['input']>
  deployer_gt?: InputMaybe<Scalars['Bytes']['input']>
  deployer_gte?: InputMaybe<Scalars['Bytes']['input']>
  deployer_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  deployer_lt?: InputMaybe<Scalars['Bytes']['input']>
  deployer_lte?: InputMaybe<Scalars['Bytes']['input']>
  deployer_not?: InputMaybe<Scalars['Bytes']['input']>
  deployer_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  deployer_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  fee?: InputMaybe<Scalars['BigInt']['input']>
  fee_gt?: InputMaybe<Scalars['BigInt']['input']>
  fee_gte?: InputMaybe<Scalars['BigInt']['input']>
  fee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  fee_lt?: InputMaybe<Scalars['BigInt']['input']>
  fee_lte?: InputMaybe<Scalars['BigInt']['input']>
  fee_not?: InputMaybe<Scalars['BigInt']['input']>
  fee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  feesToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  lastMintIndex?: InputMaybe<Scalars['BigInt']['input']>
  lastMintIndex_gt?: InputMaybe<Scalars['BigInt']['input']>
  lastMintIndex_gte?: InputMaybe<Scalars['BigInt']['input']>
  lastMintIndex_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  lastMintIndex_lt?: InputMaybe<Scalars['BigInt']['input']>
  lastMintIndex_lte?: InputMaybe<Scalars['BigInt']['input']>
  lastMintIndex_not?: InputMaybe<Scalars['BigInt']['input']>
  lastMintIndex_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidityProviderCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  mints_?: InputMaybe<Mint_Filter>
  observationIndex?: InputMaybe<Scalars['BigInt']['input']>
  observationIndex_gt?: InputMaybe<Scalars['BigInt']['input']>
  observationIndex_gte?: InputMaybe<Scalars['BigInt']['input']>
  observationIndex_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  observationIndex_lt?: InputMaybe<Scalars['BigInt']['input']>
  observationIndex_lte?: InputMaybe<Scalars['BigInt']['input']>
  observationIndex_not?: InputMaybe<Scalars['BigInt']['input']>
  observationIndex_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<Pool_Filter>>>
  plugin?: InputMaybe<Scalars['Bytes']['input']>
  pluginConfig?: InputMaybe<Scalars['Int']['input']>
  pluginConfig_gt?: InputMaybe<Scalars['Int']['input']>
  pluginConfig_gte?: InputMaybe<Scalars['Int']['input']>
  pluginConfig_in?: InputMaybe<Array<Scalars['Int']['input']>>
  pluginConfig_lt?: InputMaybe<Scalars['Int']['input']>
  pluginConfig_lte?: InputMaybe<Scalars['Int']['input']>
  pluginConfig_not?: InputMaybe<Scalars['Int']['input']>
  pluginConfig_not_in?: InputMaybe<Array<Scalars['Int']['input']>>
  plugin_contains?: InputMaybe<Scalars['Bytes']['input']>
  plugin_gt?: InputMaybe<Scalars['Bytes']['input']>
  plugin_gte?: InputMaybe<Scalars['Bytes']['input']>
  plugin_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  plugin_lt?: InputMaybe<Scalars['Bytes']['input']>
  plugin_lte?: InputMaybe<Scalars['Bytes']['input']>
  plugin_not?: InputMaybe<Scalars['Bytes']['input']>
  plugin_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  plugin_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  poolDayData_?: InputMaybe<PoolDayData_Filter>
  poolHourData_?: InputMaybe<PoolHourData_Filter>
  sqrtPrice?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_gt?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_gte?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  sqrtPrice_lt?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_lte?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_not?: InputMaybe<Scalars['BigInt']['input']>
  sqrtPrice_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  swaps_?: InputMaybe<Swap_Filter>
  tick?: InputMaybe<Scalars['BigInt']['input']>
  tickSpacing?: InputMaybe<Scalars['BigInt']['input']>
  tickSpacing_gt?: InputMaybe<Scalars['BigInt']['input']>
  tickSpacing_gte?: InputMaybe<Scalars['BigInt']['input']>
  tickSpacing_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickSpacing_lt?: InputMaybe<Scalars['BigInt']['input']>
  tickSpacing_lte?: InputMaybe<Scalars['BigInt']['input']>
  tickSpacing_not?: InputMaybe<Scalars['BigInt']['input']>
  tickSpacing_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tick_gt?: InputMaybe<Scalars['BigInt']['input']>
  tick_gte?: InputMaybe<Scalars['BigInt']['input']>
  tick_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tick_lt?: InputMaybe<Scalars['BigInt']['input']>
  tick_lte?: InputMaybe<Scalars['BigInt']['input']>
  tick_not?: InputMaybe<Scalars['BigInt']['input']>
  tick_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  ticks_?: InputMaybe<Tick_Filter>
  token0?: InputMaybe<Scalars['String']['input']>
  token0Price?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token0Price_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_not?: InputMaybe<Scalars['BigDecimal']['input']>
  token0Price_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token0_?: InputMaybe<Token_Filter>
  token0_contains?: InputMaybe<Scalars['String']['input']>
  token0_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token0_ends_with?: InputMaybe<Scalars['String']['input']>
  token0_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_gt?: InputMaybe<Scalars['String']['input']>
  token0_gte?: InputMaybe<Scalars['String']['input']>
  token0_in?: InputMaybe<Array<Scalars['String']['input']>>
  token0_lt?: InputMaybe<Scalars['String']['input']>
  token0_lte?: InputMaybe<Scalars['String']['input']>
  token0_not?: InputMaybe<Scalars['String']['input']>
  token0_not_contains?: InputMaybe<Scalars['String']['input']>
  token0_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token0_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token0_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token0_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token0_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_starts_with?: InputMaybe<Scalars['String']['input']>
  token0_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1?: InputMaybe<Scalars['String']['input']>
  token1Price?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token1Price_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_not?: InputMaybe<Scalars['BigDecimal']['input']>
  token1Price_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token1_?: InputMaybe<Token_Filter>
  token1_contains?: InputMaybe<Scalars['String']['input']>
  token1_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token1_ends_with?: InputMaybe<Scalars['String']['input']>
  token1_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_gt?: InputMaybe<Scalars['String']['input']>
  token1_gte?: InputMaybe<Scalars['String']['input']>
  token1_in?: InputMaybe<Array<Scalars['String']['input']>>
  token1_lt?: InputMaybe<Scalars['String']['input']>
  token1_lte?: InputMaybe<Scalars['String']['input']>
  token1_not?: InputMaybe<Scalars['String']['input']>
  token1_not_contains?: InputMaybe<Scalars['String']['input']>
  token1_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token1_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token1_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token1_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token1_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_starts_with?: InputMaybe<Scalars['String']['input']>
  token1_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  totalValueLockedMatic?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedMatic_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedMatic_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSDUntracked_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  txCount?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  txCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  untrackedFeesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedFeesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedFeesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedFeesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedFeesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedFeesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedFeesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedFeesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum Pool_OrderBy {
  Burns = 'burns',
  CollectedFeesToken0 = 'collectedFeesToken0',
  CollectedFeesToken1 = 'collectedFeesToken1',
  CollectedFeesUsd = 'collectedFeesUSD',
  Collects = 'collects',
  CommunityFee = 'communityFee',
  CreatedAtBlockNumber = 'createdAtBlockNumber',
  CreatedAtTimestamp = 'createdAtTimestamp',
  Deployer = 'deployer',
  Fee = 'fee',
  FeesToken0 = 'feesToken0',
  FeesToken1 = 'feesToken1',
  FeesUsd = 'feesUSD',
  Id = 'id',
  LastMintIndex = 'lastMintIndex',
  Liquidity = 'liquidity',
  LiquidityProviderCount = 'liquidityProviderCount',
  Mints = 'mints',
  ObservationIndex = 'observationIndex',
  Plugin = 'plugin',
  PluginConfig = 'pluginConfig',
  PoolDayData = 'poolDayData',
  PoolHourData = 'poolHourData',
  SqrtPrice = 'sqrtPrice',
  Swaps = 'swaps',
  Tick = 'tick',
  TickSpacing = 'tickSpacing',
  Ticks = 'ticks',
  Token0 = 'token0',
  Token0Price = 'token0Price',
  Token0Decimals = 'token0__decimals',
  Token0DerivedMatic = 'token0__derivedMatic',
  Token0FeesUsd = 'token0__feesUSD',
  Token0Id = 'token0__id',
  Token0Name = 'token0__name',
  Token0PoolCount = 'token0__poolCount',
  Token0Symbol = 'token0__symbol',
  Token0TotalSupply = 'token0__totalSupply',
  Token0TotalValueLocked = 'token0__totalValueLocked',
  Token0TotalValueLockedUsd = 'token0__totalValueLockedUSD',
  Token0TotalValueLockedUsdUntracked = 'token0__totalValueLockedUSDUntracked',
  Token0TxCount = 'token0__txCount',
  Token0UntrackedVolumeUsd = 'token0__untrackedVolumeUSD',
  Token0Volume = 'token0__volume',
  Token0VolumeUsd = 'token0__volumeUSD',
  Token1 = 'token1',
  Token1Price = 'token1Price',
  Token1Decimals = 'token1__decimals',
  Token1DerivedMatic = 'token1__derivedMatic',
  Token1FeesUsd = 'token1__feesUSD',
  Token1Id = 'token1__id',
  Token1Name = 'token1__name',
  Token1PoolCount = 'token1__poolCount',
  Token1Symbol = 'token1__symbol',
  Token1TotalSupply = 'token1__totalSupply',
  Token1TotalValueLocked = 'token1__totalValueLocked',
  Token1TotalValueLockedUsd = 'token1__totalValueLockedUSD',
  Token1TotalValueLockedUsdUntracked = 'token1__totalValueLockedUSDUntracked',
  Token1TxCount = 'token1__txCount',
  Token1UntrackedVolumeUsd = 'token1__untrackedVolumeUSD',
  Token1Volume = 'token1__volume',
  Token1VolumeUsd = 'token1__volumeUSD',
  TotalValueLockedMatic = 'totalValueLockedMatic',
  TotalValueLockedToken0 = 'totalValueLockedToken0',
  TotalValueLockedToken1 = 'totalValueLockedToken1',
  TotalValueLockedUsd = 'totalValueLockedUSD',
  TotalValueLockedUsdUntracked = 'totalValueLockedUSDUntracked',
  TxCount = 'txCount',
  UntrackedFeesUsd = 'untrackedFeesUSD',
  UntrackedVolumeUsd = 'untrackedVolumeUSD',
  VolumeToken0 = 'volumeToken0',
  VolumeToken1 = 'volumeToken1',
  VolumeUsd = 'volumeUSD',
}

export type Position = {
  __typename?: 'Position'
  collectedFeesToken0: Scalars['BigDecimal']['output']
  collectedFeesToken1: Scalars['BigDecimal']['output']
  collectedToken0: Scalars['BigDecimal']['output']
  collectedToken1: Scalars['BigDecimal']['output']
  depositedToken0: Scalars['BigDecimal']['output']
  depositedToken1: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  liquidity: Scalars['BigInt']['output']
  owner: Scalars['Bytes']['output']
  pool: Pool
  tickLower: Tick
  tickUpper: Tick
  token0: Token
  token1: Token
  transaction: Transaction
  withdrawnToken0: Scalars['BigDecimal']['output']
  withdrawnToken1: Scalars['BigDecimal']['output']
}

export type PositionSnapshot = {
  __typename?: 'PositionSnapshot'
  blockNumber: Scalars['BigInt']['output']
  collectedFeesToken0: Scalars['BigDecimal']['output']
  collectedFeesToken1: Scalars['BigDecimal']['output']
  depositedToken0: Scalars['BigDecimal']['output']
  depositedToken1: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  liquidity: Scalars['BigInt']['output']
  owner: Scalars['Bytes']['output']
  pool: Pool
  position: Position
  timestamp: Scalars['BigInt']['output']
  transaction: Transaction
  withdrawnToken0: Scalars['BigDecimal']['output']
  withdrawnToken1: Scalars['BigDecimal']['output']
}

export type PositionSnapshot_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<PositionSnapshot_Filter>>>
  blockNumber?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_gt?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_gte?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  blockNumber_lt?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_lte?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_not?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  collectedFeesToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  depositedToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  depositedToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  depositedToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  depositedToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  liquidity?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<PositionSnapshot_Filter>>>
  owner?: InputMaybe<Scalars['Bytes']['input']>
  owner_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_gt?: InputMaybe<Scalars['Bytes']['input']>
  owner_gte?: InputMaybe<Scalars['Bytes']['input']>
  owner_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner_lt?: InputMaybe<Scalars['Bytes']['input']>
  owner_lte?: InputMaybe<Scalars['Bytes']['input']>
  owner_not?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  position?: InputMaybe<Scalars['String']['input']>
  position_?: InputMaybe<Position_Filter>
  position_contains?: InputMaybe<Scalars['String']['input']>
  position_contains_nocase?: InputMaybe<Scalars['String']['input']>
  position_ends_with?: InputMaybe<Scalars['String']['input']>
  position_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  position_gt?: InputMaybe<Scalars['String']['input']>
  position_gte?: InputMaybe<Scalars['String']['input']>
  position_in?: InputMaybe<Array<Scalars['String']['input']>>
  position_lt?: InputMaybe<Scalars['String']['input']>
  position_lte?: InputMaybe<Scalars['String']['input']>
  position_not?: InputMaybe<Scalars['String']['input']>
  position_not_contains?: InputMaybe<Scalars['String']['input']>
  position_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  position_not_ends_with?: InputMaybe<Scalars['String']['input']>
  position_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  position_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  position_not_starts_with?: InputMaybe<Scalars['String']['input']>
  position_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  position_starts_with?: InputMaybe<Scalars['String']['input']>
  position_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  timestamp?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  transaction?: InputMaybe<Scalars['String']['input']>
  transaction_?: InputMaybe<Transaction_Filter>
  transaction_contains?: InputMaybe<Scalars['String']['input']>
  transaction_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_gt?: InputMaybe<Scalars['String']['input']>
  transaction_gte?: InputMaybe<Scalars['String']['input']>
  transaction_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_lt?: InputMaybe<Scalars['String']['input']>
  transaction_lte?: InputMaybe<Scalars['String']['input']>
  transaction_not?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_not_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  withdrawnToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  withdrawnToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  withdrawnToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  withdrawnToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum PositionSnapshot_OrderBy {
  BlockNumber = 'blockNumber',
  CollectedFeesToken0 = 'collectedFeesToken0',
  CollectedFeesToken1 = 'collectedFeesToken1',
  DepositedToken0 = 'depositedToken0',
  DepositedToken1 = 'depositedToken1',
  Id = 'id',
  Liquidity = 'liquidity',
  Owner = 'owner',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  Position = 'position',
  PositionCollectedFeesToken0 = 'position__collectedFeesToken0',
  PositionCollectedFeesToken1 = 'position__collectedFeesToken1',
  PositionCollectedToken0 = 'position__collectedToken0',
  PositionCollectedToken1 = 'position__collectedToken1',
  PositionDepositedToken0 = 'position__depositedToken0',
  PositionDepositedToken1 = 'position__depositedToken1',
  PositionId = 'position__id',
  PositionLiquidity = 'position__liquidity',
  PositionOwner = 'position__owner',
  PositionWithdrawnToken0 = 'position__withdrawnToken0',
  PositionWithdrawnToken1 = 'position__withdrawnToken1',
  Timestamp = 'timestamp',
  Transaction = 'transaction',
  TransactionBlockNumber = 'transaction__blockNumber',
  TransactionGasLimit = 'transaction__gasLimit',
  TransactionGasPrice = 'transaction__gasPrice',
  TransactionId = 'transaction__id',
  TransactionTimestamp = 'transaction__timestamp',
  WithdrawnToken0 = 'withdrawnToken0',
  WithdrawnToken1 = 'withdrawnToken1',
}

export type PositionTransferCache = {
  __typename?: 'PositionTransferCache'
  id: Scalars['ID']['output']
  owner: Scalars['Bytes']['output']
}

export type PositionTransferCache_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<PositionTransferCache_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  or?: InputMaybe<Array<InputMaybe<PositionTransferCache_Filter>>>
  owner?: InputMaybe<Scalars['Bytes']['input']>
  owner_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_gt?: InputMaybe<Scalars['Bytes']['input']>
  owner_gte?: InputMaybe<Scalars['Bytes']['input']>
  owner_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner_lt?: InputMaybe<Scalars['Bytes']['input']>
  owner_lte?: InputMaybe<Scalars['Bytes']['input']>
  owner_not?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
}

export enum PositionTransferCache_OrderBy {
  Id = 'id',
  Owner = 'owner',
}

export type Position_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Position_Filter>>>
  collectedFeesToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  depositedToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  depositedToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  depositedToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  depositedToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  depositedToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  liquidity?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<Position_Filter>>>
  owner?: InputMaybe<Scalars['Bytes']['input']>
  owner_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_gt?: InputMaybe<Scalars['Bytes']['input']>
  owner_gte?: InputMaybe<Scalars['Bytes']['input']>
  owner_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner_lt?: InputMaybe<Scalars['Bytes']['input']>
  owner_lte?: InputMaybe<Scalars['Bytes']['input']>
  owner_not?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  tickLower?: InputMaybe<Scalars['String']['input']>
  tickLower_?: InputMaybe<Tick_Filter>
  tickLower_contains?: InputMaybe<Scalars['String']['input']>
  tickLower_contains_nocase?: InputMaybe<Scalars['String']['input']>
  tickLower_ends_with?: InputMaybe<Scalars['String']['input']>
  tickLower_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  tickLower_gt?: InputMaybe<Scalars['String']['input']>
  tickLower_gte?: InputMaybe<Scalars['String']['input']>
  tickLower_in?: InputMaybe<Array<Scalars['String']['input']>>
  tickLower_lt?: InputMaybe<Scalars['String']['input']>
  tickLower_lte?: InputMaybe<Scalars['String']['input']>
  tickLower_not?: InputMaybe<Scalars['String']['input']>
  tickLower_not_contains?: InputMaybe<Scalars['String']['input']>
  tickLower_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  tickLower_not_ends_with?: InputMaybe<Scalars['String']['input']>
  tickLower_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  tickLower_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  tickLower_not_starts_with?: InputMaybe<Scalars['String']['input']>
  tickLower_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  tickLower_starts_with?: InputMaybe<Scalars['String']['input']>
  tickLower_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  tickUpper?: InputMaybe<Scalars['String']['input']>
  tickUpper_?: InputMaybe<Tick_Filter>
  tickUpper_contains?: InputMaybe<Scalars['String']['input']>
  tickUpper_contains_nocase?: InputMaybe<Scalars['String']['input']>
  tickUpper_ends_with?: InputMaybe<Scalars['String']['input']>
  tickUpper_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  tickUpper_gt?: InputMaybe<Scalars['String']['input']>
  tickUpper_gte?: InputMaybe<Scalars['String']['input']>
  tickUpper_in?: InputMaybe<Array<Scalars['String']['input']>>
  tickUpper_lt?: InputMaybe<Scalars['String']['input']>
  tickUpper_lte?: InputMaybe<Scalars['String']['input']>
  tickUpper_not?: InputMaybe<Scalars['String']['input']>
  tickUpper_not_contains?: InputMaybe<Scalars['String']['input']>
  tickUpper_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  tickUpper_not_ends_with?: InputMaybe<Scalars['String']['input']>
  tickUpper_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  tickUpper_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  tickUpper_not_starts_with?: InputMaybe<Scalars['String']['input']>
  tickUpper_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  tickUpper_starts_with?: InputMaybe<Scalars['String']['input']>
  tickUpper_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0?: InputMaybe<Scalars['String']['input']>
  token0_?: InputMaybe<Token_Filter>
  token0_contains?: InputMaybe<Scalars['String']['input']>
  token0_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token0_ends_with?: InputMaybe<Scalars['String']['input']>
  token0_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_gt?: InputMaybe<Scalars['String']['input']>
  token0_gte?: InputMaybe<Scalars['String']['input']>
  token0_in?: InputMaybe<Array<Scalars['String']['input']>>
  token0_lt?: InputMaybe<Scalars['String']['input']>
  token0_lte?: InputMaybe<Scalars['String']['input']>
  token0_not?: InputMaybe<Scalars['String']['input']>
  token0_not_contains?: InputMaybe<Scalars['String']['input']>
  token0_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token0_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token0_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token0_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token0_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_starts_with?: InputMaybe<Scalars['String']['input']>
  token0_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1?: InputMaybe<Scalars['String']['input']>
  token1_?: InputMaybe<Token_Filter>
  token1_contains?: InputMaybe<Scalars['String']['input']>
  token1_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token1_ends_with?: InputMaybe<Scalars['String']['input']>
  token1_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_gt?: InputMaybe<Scalars['String']['input']>
  token1_gte?: InputMaybe<Scalars['String']['input']>
  token1_in?: InputMaybe<Array<Scalars['String']['input']>>
  token1_lt?: InputMaybe<Scalars['String']['input']>
  token1_lte?: InputMaybe<Scalars['String']['input']>
  token1_not?: InputMaybe<Scalars['String']['input']>
  token1_not_contains?: InputMaybe<Scalars['String']['input']>
  token1_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token1_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token1_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token1_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token1_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_starts_with?: InputMaybe<Scalars['String']['input']>
  token1_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction?: InputMaybe<Scalars['String']['input']>
  transaction_?: InputMaybe<Transaction_Filter>
  transaction_contains?: InputMaybe<Scalars['String']['input']>
  transaction_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_gt?: InputMaybe<Scalars['String']['input']>
  transaction_gte?: InputMaybe<Scalars['String']['input']>
  transaction_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_lt?: InputMaybe<Scalars['String']['input']>
  transaction_lte?: InputMaybe<Scalars['String']['input']>
  transaction_not?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_not_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  withdrawnToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  withdrawnToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  withdrawnToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  withdrawnToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  withdrawnToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum Position_OrderBy {
  CollectedFeesToken0 = 'collectedFeesToken0',
  CollectedFeesToken1 = 'collectedFeesToken1',
  CollectedToken0 = 'collectedToken0',
  CollectedToken1 = 'collectedToken1',
  DepositedToken0 = 'depositedToken0',
  DepositedToken1 = 'depositedToken1',
  Id = 'id',
  Liquidity = 'liquidity',
  Owner = 'owner',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  TickLower = 'tickLower',
  TickLowerCollectedFeesToken0 = 'tickLower__collectedFeesToken0',
  TickLowerCollectedFeesToken1 = 'tickLower__collectedFeesToken1',
  TickLowerCollectedFeesUsd = 'tickLower__collectedFeesUSD',
  TickLowerCreatedAtBlockNumber = 'tickLower__createdAtBlockNumber',
  TickLowerCreatedAtTimestamp = 'tickLower__createdAtTimestamp',
  TickLowerFeesUsd = 'tickLower__feesUSD',
  TickLowerId = 'tickLower__id',
  TickLowerLiquidityGross = 'tickLower__liquidityGross',
  TickLowerLiquidityNet = 'tickLower__liquidityNet',
  TickLowerLiquidityProviderCount = 'tickLower__liquidityProviderCount',
  TickLowerPoolAddress = 'tickLower__poolAddress',
  TickLowerPrice0 = 'tickLower__price0',
  TickLowerPrice1 = 'tickLower__price1',
  TickLowerTickIdx = 'tickLower__tickIdx',
  TickLowerUntrackedVolumeUsd = 'tickLower__untrackedVolumeUSD',
  TickLowerVolumeToken0 = 'tickLower__volumeToken0',
  TickLowerVolumeToken1 = 'tickLower__volumeToken1',
  TickLowerVolumeUsd = 'tickLower__volumeUSD',
  TickUpper = 'tickUpper',
  TickUpperCollectedFeesToken0 = 'tickUpper__collectedFeesToken0',
  TickUpperCollectedFeesToken1 = 'tickUpper__collectedFeesToken1',
  TickUpperCollectedFeesUsd = 'tickUpper__collectedFeesUSD',
  TickUpperCreatedAtBlockNumber = 'tickUpper__createdAtBlockNumber',
  TickUpperCreatedAtTimestamp = 'tickUpper__createdAtTimestamp',
  TickUpperFeesUsd = 'tickUpper__feesUSD',
  TickUpperId = 'tickUpper__id',
  TickUpperLiquidityGross = 'tickUpper__liquidityGross',
  TickUpperLiquidityNet = 'tickUpper__liquidityNet',
  TickUpperLiquidityProviderCount = 'tickUpper__liquidityProviderCount',
  TickUpperPoolAddress = 'tickUpper__poolAddress',
  TickUpperPrice0 = 'tickUpper__price0',
  TickUpperPrice1 = 'tickUpper__price1',
  TickUpperTickIdx = 'tickUpper__tickIdx',
  TickUpperUntrackedVolumeUsd = 'tickUpper__untrackedVolumeUSD',
  TickUpperVolumeToken0 = 'tickUpper__volumeToken0',
  TickUpperVolumeToken1 = 'tickUpper__volumeToken1',
  TickUpperVolumeUsd = 'tickUpper__volumeUSD',
  Token0 = 'token0',
  Token0Decimals = 'token0__decimals',
  Token0DerivedMatic = 'token0__derivedMatic',
  Token0FeesUsd = 'token0__feesUSD',
  Token0Id = 'token0__id',
  Token0Name = 'token0__name',
  Token0PoolCount = 'token0__poolCount',
  Token0Symbol = 'token0__symbol',
  Token0TotalSupply = 'token0__totalSupply',
  Token0TotalValueLocked = 'token0__totalValueLocked',
  Token0TotalValueLockedUsd = 'token0__totalValueLockedUSD',
  Token0TotalValueLockedUsdUntracked = 'token0__totalValueLockedUSDUntracked',
  Token0TxCount = 'token0__txCount',
  Token0UntrackedVolumeUsd = 'token0__untrackedVolumeUSD',
  Token0Volume = 'token0__volume',
  Token0VolumeUsd = 'token0__volumeUSD',
  Token1 = 'token1',
  Token1Decimals = 'token1__decimals',
  Token1DerivedMatic = 'token1__derivedMatic',
  Token1FeesUsd = 'token1__feesUSD',
  Token1Id = 'token1__id',
  Token1Name = 'token1__name',
  Token1PoolCount = 'token1__poolCount',
  Token1Symbol = 'token1__symbol',
  Token1TotalSupply = 'token1__totalSupply',
  Token1TotalValueLocked = 'token1__totalValueLocked',
  Token1TotalValueLockedUsd = 'token1__totalValueLockedUSD',
  Token1TotalValueLockedUsdUntracked = 'token1__totalValueLockedUSDUntracked',
  Token1TxCount = 'token1__txCount',
  Token1UntrackedVolumeUsd = 'token1__untrackedVolumeUSD',
  Token1Volume = 'token1__volume',
  Token1VolumeUsd = 'token1__volumeUSD',
  Transaction = 'transaction',
  TransactionBlockNumber = 'transaction__blockNumber',
  TransactionGasLimit = 'transaction__gasLimit',
  TransactionGasPrice = 'transaction__gasPrice',
  TransactionId = 'transaction__id',
  TransactionTimestamp = 'transaction__timestamp',
  WithdrawnToken0 = 'withdrawnToken0',
  WithdrawnToken1 = 'withdrawnToken1',
}

export type Query = {
  __typename?: 'Query'
  /** Access to subgraph metadata */
  _meta?: Maybe<_Meta_>
  algebraDayData?: Maybe<AlgebraDayData>
  algebraDayDatas: Array<AlgebraDayData>
  algebraHourData?: Maybe<AlgebraHourData>
  algebraHourDatas: Array<AlgebraHourData>
  block?: Maybe<Block>
  blocks: Array<Block>
  bundle?: Maybe<Bundle>
  bundles: Array<Bundle>
  burn?: Maybe<Burn>
  burnFeeCache?: Maybe<BurnFeeCache>
  burnFeeCaches: Array<BurnFeeCache>
  burns: Array<Burn>
  collect?: Maybe<Collect>
  collects: Array<Collect>
  deposit?: Maybe<Deposit>
  deposits: Array<Deposit>
  epoch?: Maybe<Epoch>
  epoches: Array<Epoch>
  eternalFarming?: Maybe<EternalFarming>
  eternalFarmings: Array<EternalFarming>
  factories: Array<Factory>
  factory?: Maybe<Factory>
  feeHourData?: Maybe<FeeHourData>
  feeHourDatas: Array<FeeHourData>
  flash?: Maybe<Flash>
  flashes: Array<Flash>
  limitOrder?: Maybe<LimitOrder>
  limitOrders: Array<LimitOrder>
  mint?: Maybe<Mint>
  mints: Array<Mint>
  plugin?: Maybe<Plugin>
  plugins: Array<Plugin>
  pool?: Maybe<Pool>
  poolDayData?: Maybe<PoolDayData>
  poolDayDatas: Array<PoolDayData>
  poolFeeData?: Maybe<PoolFeeData>
  poolFeeDatas: Array<PoolFeeData>
  poolHourData?: Maybe<PoolHourData>
  poolHourDatas: Array<PoolHourData>
  poolPosition?: Maybe<PoolPosition>
  poolPositions: Array<PoolPosition>
  pools: Array<Pool>
  position?: Maybe<Position>
  positionSnapshot?: Maybe<PositionSnapshot>
  positionSnapshots: Array<PositionSnapshot>
  positionTransferCache?: Maybe<PositionTransferCache>
  positionTransferCaches: Array<PositionTransferCache>
  positions: Array<Position>
  reward?: Maybe<Reward>
  rewards: Array<Reward>
  swap?: Maybe<Swap>
  swapFeeCache?: Maybe<SwapFeeCache>
  swapFeeCaches: Array<SwapFeeCache>
  swaps: Array<Swap>
  tick?: Maybe<Tick>
  tickHourData?: Maybe<TickHourData>
  tickHourDatas: Array<TickHourData>
  ticks: Array<Tick>
  token?: Maybe<Token>
  tokenDayData?: Maybe<TokenDayData>
  tokenDayDatas: Array<TokenDayData>
  tokenHourData?: Maybe<TokenHourData>
  tokenHourDatas: Array<TokenHourData>
  tokens: Array<Token>
  transaction?: Maybe<Transaction>
  transactions: Array<Transaction>
}

export type Query_MetaArgs = {
  block?: InputMaybe<Block_Height>
}

export type QueryAlgebraDayDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryAlgebraDayDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<AlgebraDayData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<AlgebraDayData_Filter>
}

export type QueryAlgebraHourDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryAlgebraHourDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<AlgebraHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<AlgebraHourData_Filter>
}

export type QueryBlockArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryBlocksArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Block_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Block_Filter>
}

export type QueryBundleArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryBundlesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Bundle_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Bundle_Filter>
}

export type QueryBurnArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryBurnFeeCacheArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryBurnFeeCachesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<BurnFeeCache_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<BurnFeeCache_Filter>
}

export type QueryBurnsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Burn_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Burn_Filter>
}

export type QueryCollectArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryCollectsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Collect_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Collect_Filter>
}

export type QueryDepositArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryDepositsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Deposit_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Deposit_Filter>
}

export type QueryEpochArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryEpochesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Epoch_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Epoch_Filter>
}

export type QueryEternalFarmingArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryEternalFarmingsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<EternalFarming_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<EternalFarming_Filter>
}

export type QueryFactoriesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Factory_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Factory_Filter>
}

export type QueryFactoryArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryFeeHourDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryFeeHourDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<FeeHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<FeeHourData_Filter>
}

export type QueryFlashArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryFlashesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Flash_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Flash_Filter>
}

export type QueryLimitOrderArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryLimitOrdersArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<LimitOrder_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<LimitOrder_Filter>
}

export type QueryMintArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryMintsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Mint_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Mint_Filter>
}

export type QueryPluginArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryPluginsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Plugin_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Plugin_Filter>
}

export type QueryPoolArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryPoolDayDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryPoolDayDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PoolDayData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PoolDayData_Filter>
}

export type QueryPoolFeeDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryPoolFeeDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PoolFeeData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PoolFeeData_Filter>
}

export type QueryPoolHourDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryPoolHourDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PoolHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PoolHourData_Filter>
}

export type QueryPoolPositionArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryPoolPositionsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PoolPosition_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PoolPosition_Filter>
}

export type QueryPoolsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Pool_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Pool_Filter>
}

export type QueryPositionArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryPositionSnapshotArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryPositionSnapshotsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PositionSnapshot_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PositionSnapshot_Filter>
}

export type QueryPositionTransferCacheArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryPositionTransferCachesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PositionTransferCache_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PositionTransferCache_Filter>
}

export type QueryPositionsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Position_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Position_Filter>
}

export type QueryRewardArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryRewardsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Reward_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Reward_Filter>
}

export type QuerySwapArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QuerySwapFeeCacheArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QuerySwapFeeCachesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<SwapFeeCache_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<SwapFeeCache_Filter>
}

export type QuerySwapsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Swap_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Swap_Filter>
}

export type QueryTickArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryTickHourDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryTickHourDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<TickHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<TickHourData_Filter>
}

export type QueryTicksArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Tick_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Tick_Filter>
}

export type QueryTokenArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryTokenDayDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryTokenDayDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<TokenDayData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<TokenDayData_Filter>
}

export type QueryTokenHourDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryTokenHourDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<TokenHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<TokenHourData_Filter>
}

export type QueryTokensArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Token_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Token_Filter>
}

export type QueryTransactionArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type QueryTransactionsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Transaction_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Transaction_Filter>
}

export type Reward = {
  __typename?: 'Reward'
  amount: Scalars['BigInt']['output']
  id: Scalars['ID']['output']
  owner: Scalars['Bytes']['output']
  rewardAddress: Scalars['Bytes']['output']
}

export type Reward_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  amount?: InputMaybe<Scalars['BigInt']['input']>
  amount_gt?: InputMaybe<Scalars['BigInt']['input']>
  amount_gte?: InputMaybe<Scalars['BigInt']['input']>
  amount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  amount_lt?: InputMaybe<Scalars['BigInt']['input']>
  amount_lte?: InputMaybe<Scalars['BigInt']['input']>
  amount_not?: InputMaybe<Scalars['BigInt']['input']>
  amount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  and?: InputMaybe<Array<InputMaybe<Reward_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  or?: InputMaybe<Array<InputMaybe<Reward_Filter>>>
  owner?: InputMaybe<Scalars['Bytes']['input']>
  owner_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_gt?: InputMaybe<Scalars['Bytes']['input']>
  owner_gte?: InputMaybe<Scalars['Bytes']['input']>
  owner_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  owner_lt?: InputMaybe<Scalars['Bytes']['input']>
  owner_lte?: InputMaybe<Scalars['Bytes']['input']>
  owner_not?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  owner_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  rewardAddress?: InputMaybe<Scalars['Bytes']['input']>
  rewardAddress_contains?: InputMaybe<Scalars['Bytes']['input']>
  rewardAddress_gt?: InputMaybe<Scalars['Bytes']['input']>
  rewardAddress_gte?: InputMaybe<Scalars['Bytes']['input']>
  rewardAddress_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  rewardAddress_lt?: InputMaybe<Scalars['Bytes']['input']>
  rewardAddress_lte?: InputMaybe<Scalars['Bytes']['input']>
  rewardAddress_not?: InputMaybe<Scalars['Bytes']['input']>
  rewardAddress_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  rewardAddress_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
}

export enum Reward_OrderBy {
  Amount = 'amount',
  Id = 'id',
  Owner = 'owner',
  RewardAddress = 'rewardAddress',
}

export type Subscription = {
  __typename?: 'Subscription'
  /** Access to subgraph metadata */
  _meta?: Maybe<_Meta_>
  algebraDayData?: Maybe<AlgebraDayData>
  algebraDayDatas: Array<AlgebraDayData>
  algebraHourData?: Maybe<AlgebraHourData>
  algebraHourDatas: Array<AlgebraHourData>
  block?: Maybe<Block>
  blocks: Array<Block>
  bundle?: Maybe<Bundle>
  bundles: Array<Bundle>
  burn?: Maybe<Burn>
  burnFeeCache?: Maybe<BurnFeeCache>
  burnFeeCaches: Array<BurnFeeCache>
  burns: Array<Burn>
  collect?: Maybe<Collect>
  collects: Array<Collect>
  deposit?: Maybe<Deposit>
  deposits: Array<Deposit>
  eternalFarming?: Maybe<EternalFarming>
  eternalFarmings: Array<EternalFarming>
  factories: Array<Factory>
  factory?: Maybe<Factory>
  feeHourData?: Maybe<FeeHourData>
  feeHourDatas: Array<FeeHourData>
  flash?: Maybe<Flash>
  flashes: Array<Flash>
  mint?: Maybe<Mint>
  mints: Array<Mint>
  plugin?: Maybe<Plugin>
  plugins: Array<Plugin>
  pool?: Maybe<Pool>
  poolDayData?: Maybe<PoolDayData>
  poolDayDatas: Array<PoolDayData>
  poolFeeData?: Maybe<PoolFeeData>
  poolFeeDatas: Array<PoolFeeData>
  poolHourData?: Maybe<PoolHourData>
  poolHourDatas: Array<PoolHourData>
  poolPosition?: Maybe<PoolPosition>
  poolPositions: Array<PoolPosition>
  pools: Array<Pool>
  position?: Maybe<Position>
  positionSnapshot?: Maybe<PositionSnapshot>
  positionSnapshots: Array<PositionSnapshot>
  positionTransferCache?: Maybe<PositionTransferCache>
  positionTransferCaches: Array<PositionTransferCache>
  positions: Array<Position>
  reward?: Maybe<Reward>
  rewards: Array<Reward>
  swap?: Maybe<Swap>
  swapFeeCache?: Maybe<SwapFeeCache>
  swapFeeCaches: Array<SwapFeeCache>
  swaps: Array<Swap>
  tick?: Maybe<Tick>
  tickHourData?: Maybe<TickHourData>
  tickHourDatas: Array<TickHourData>
  ticks: Array<Tick>
  token?: Maybe<Token>
  tokenDayData?: Maybe<TokenDayData>
  tokenDayDatas: Array<TokenDayData>
  tokenHourData?: Maybe<TokenHourData>
  tokenHourDatas: Array<TokenHourData>
  tokens: Array<Token>
  transaction?: Maybe<Transaction>
  transactions: Array<Transaction>
}

export type Subscription_MetaArgs = {
  block?: InputMaybe<Block_Height>
}

export type SubscriptionAlgebraDayDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionAlgebraDayDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<AlgebraDayData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<AlgebraDayData_Filter>
}

export type SubscriptionAlgebraHourDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionAlgebraHourDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<AlgebraHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<AlgebraHourData_Filter>
}

export type SubscriptionBlockArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionBlocksArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Block_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Block_Filter>
}

export type SubscriptionBundleArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionBundlesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Bundle_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Bundle_Filter>
}

export type SubscriptionBurnArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionBurnFeeCacheArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionBurnFeeCachesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<BurnFeeCache_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<BurnFeeCache_Filter>
}

export type SubscriptionBurnsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Burn_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Burn_Filter>
}

export type SubscriptionCollectArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionCollectsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Collect_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Collect_Filter>
}

export type SubscriptionDepositArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionDepositsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Deposit_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Deposit_Filter>
}

export type SubscriptionEternalFarmingArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionEternalFarmingsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<EternalFarming_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<EternalFarming_Filter>
}

export type SubscriptionFactoriesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Factory_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Factory_Filter>
}

export type SubscriptionFactoryArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionFeeHourDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionFeeHourDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<FeeHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<FeeHourData_Filter>
}

export type SubscriptionFlashArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionFlashesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Flash_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Flash_Filter>
}

export type SubscriptionMintArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionMintsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Mint_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Mint_Filter>
}

export type SubscriptionPluginArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionPluginsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Plugin_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Plugin_Filter>
}

export type SubscriptionPoolArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionPoolDayDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionPoolDayDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PoolDayData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PoolDayData_Filter>
}

export type SubscriptionPoolFeeDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionPoolFeeDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PoolFeeData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PoolFeeData_Filter>
}

export type SubscriptionPoolHourDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionPoolHourDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PoolHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PoolHourData_Filter>
}

export type SubscriptionPoolPositionArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionPoolPositionsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PoolPosition_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PoolPosition_Filter>
}

export type SubscriptionPoolsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Pool_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Pool_Filter>
}

export type SubscriptionPositionArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionPositionSnapshotArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionPositionSnapshotsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PositionSnapshot_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PositionSnapshot_Filter>
}

export type SubscriptionPositionTransferCacheArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionPositionTransferCachesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<PositionTransferCache_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<PositionTransferCache_Filter>
}

export type SubscriptionPositionsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Position_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Position_Filter>
}

export type SubscriptionRewardArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionRewardsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Reward_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Reward_Filter>
}

export type SubscriptionSwapArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionSwapFeeCacheArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionSwapFeeCachesArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<SwapFeeCache_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<SwapFeeCache_Filter>
}

export type SubscriptionSwapsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Swap_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Swap_Filter>
}

export type SubscriptionTickArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionTickHourDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionTickHourDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<TickHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<TickHourData_Filter>
}

export type SubscriptionTicksArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Tick_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Tick_Filter>
}

export type SubscriptionTokenArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionTokenDayDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionTokenDayDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<TokenDayData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<TokenDayData_Filter>
}

export type SubscriptionTokenHourDataArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionTokenHourDatasArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<TokenHourData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<TokenHourData_Filter>
}

export type SubscriptionTokensArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Token_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Token_Filter>
}

export type SubscriptionTransactionArgs = {
  block?: InputMaybe<Block_Height>
  id: Scalars['ID']['input']
  subgraphError?: _SubgraphErrorPolicy_
}

export type SubscriptionTransactionsArgs = {
  block?: InputMaybe<Block_Height>
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Transaction_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  subgraphError?: _SubgraphErrorPolicy_
  where?: InputMaybe<Transaction_Filter>
}

export type Swap = {
  __typename?: 'Swap'
  amount0: Scalars['BigDecimal']['output']
  amount1: Scalars['BigDecimal']['output']
  amountUSD: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  liquidity: Scalars['BigInt']['output']
  logIndex?: Maybe<Scalars['BigInt']['output']>
  origin: Scalars['Bytes']['output']
  pool: Pool
  price: Scalars['BigInt']['output']
  recipient: Scalars['Bytes']['output']
  sender: Scalars['Bytes']['output']
  tick: Scalars['BigInt']['output']
  timestamp: Scalars['BigInt']['output']
  token0: Token
  token1: Token
  transaction: Transaction
}

export type SwapFeeCache = {
  __typename?: 'SwapFeeCache'
  id: Scalars['ID']['output']
  overrideFee: Scalars['BigInt']['output']
  pluginFee: Scalars['BigInt']['output']
}

export type SwapFeeCache_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<SwapFeeCache_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  or?: InputMaybe<Array<InputMaybe<SwapFeeCache_Filter>>>
  overrideFee?: InputMaybe<Scalars['BigInt']['input']>
  overrideFee_gt?: InputMaybe<Scalars['BigInt']['input']>
  overrideFee_gte?: InputMaybe<Scalars['BigInt']['input']>
  overrideFee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  overrideFee_lt?: InputMaybe<Scalars['BigInt']['input']>
  overrideFee_lte?: InputMaybe<Scalars['BigInt']['input']>
  overrideFee_not?: InputMaybe<Scalars['BigInt']['input']>
  overrideFee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  pluginFee?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_gt?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_gte?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  pluginFee_lt?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_lte?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_not?: InputMaybe<Scalars['BigInt']['input']>
  pluginFee_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
}

export enum SwapFeeCache_OrderBy {
  Id = 'id',
  OverrideFee = 'overrideFee',
  PluginFee = 'pluginFee',
}

export type Swap_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  amount0?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amount1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amount1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amountUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  amountUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  amountUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  and?: InputMaybe<Array<InputMaybe<Swap_Filter>>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  liquidity?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidity_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidity_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  logIndex?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_gt?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_gte?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  logIndex_lt?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_lte?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_not?: InputMaybe<Scalars['BigInt']['input']>
  logIndex_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<Swap_Filter>>>
  origin?: InputMaybe<Scalars['Bytes']['input']>
  origin_contains?: InputMaybe<Scalars['Bytes']['input']>
  origin_gt?: InputMaybe<Scalars['Bytes']['input']>
  origin_gte?: InputMaybe<Scalars['Bytes']['input']>
  origin_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  origin_lt?: InputMaybe<Scalars['Bytes']['input']>
  origin_lte?: InputMaybe<Scalars['Bytes']['input']>
  origin_not?: InputMaybe<Scalars['Bytes']['input']>
  origin_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  origin_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  price?: InputMaybe<Scalars['BigInt']['input']>
  price_gt?: InputMaybe<Scalars['BigInt']['input']>
  price_gte?: InputMaybe<Scalars['BigInt']['input']>
  price_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  price_lt?: InputMaybe<Scalars['BigInt']['input']>
  price_lte?: InputMaybe<Scalars['BigInt']['input']>
  price_not?: InputMaybe<Scalars['BigInt']['input']>
  price_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  recipient?: InputMaybe<Scalars['Bytes']['input']>
  recipient_contains?: InputMaybe<Scalars['Bytes']['input']>
  recipient_gt?: InputMaybe<Scalars['Bytes']['input']>
  recipient_gte?: InputMaybe<Scalars['Bytes']['input']>
  recipient_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  recipient_lt?: InputMaybe<Scalars['Bytes']['input']>
  recipient_lte?: InputMaybe<Scalars['Bytes']['input']>
  recipient_not?: InputMaybe<Scalars['Bytes']['input']>
  recipient_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  recipient_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  sender?: InputMaybe<Scalars['Bytes']['input']>
  sender_contains?: InputMaybe<Scalars['Bytes']['input']>
  sender_gt?: InputMaybe<Scalars['Bytes']['input']>
  sender_gte?: InputMaybe<Scalars['Bytes']['input']>
  sender_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  sender_lt?: InputMaybe<Scalars['Bytes']['input']>
  sender_lte?: InputMaybe<Scalars['Bytes']['input']>
  sender_not?: InputMaybe<Scalars['Bytes']['input']>
  sender_not_contains?: InputMaybe<Scalars['Bytes']['input']>
  sender_not_in?: InputMaybe<Array<Scalars['Bytes']['input']>>
  tick?: InputMaybe<Scalars['BigInt']['input']>
  tick_gt?: InputMaybe<Scalars['BigInt']['input']>
  tick_gte?: InputMaybe<Scalars['BigInt']['input']>
  tick_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tick_lt?: InputMaybe<Scalars['BigInt']['input']>
  tick_lte?: InputMaybe<Scalars['BigInt']['input']>
  tick_not?: InputMaybe<Scalars['BigInt']['input']>
  tick_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  token0?: InputMaybe<Scalars['String']['input']>
  token0_?: InputMaybe<Token_Filter>
  token0_contains?: InputMaybe<Scalars['String']['input']>
  token0_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token0_ends_with?: InputMaybe<Scalars['String']['input']>
  token0_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_gt?: InputMaybe<Scalars['String']['input']>
  token0_gte?: InputMaybe<Scalars['String']['input']>
  token0_in?: InputMaybe<Array<Scalars['String']['input']>>
  token0_lt?: InputMaybe<Scalars['String']['input']>
  token0_lte?: InputMaybe<Scalars['String']['input']>
  token0_not?: InputMaybe<Scalars['String']['input']>
  token0_not_contains?: InputMaybe<Scalars['String']['input']>
  token0_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token0_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token0_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token0_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token0_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token0_starts_with?: InputMaybe<Scalars['String']['input']>
  token0_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1?: InputMaybe<Scalars['String']['input']>
  token1_?: InputMaybe<Token_Filter>
  token1_contains?: InputMaybe<Scalars['String']['input']>
  token1_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token1_ends_with?: InputMaybe<Scalars['String']['input']>
  token1_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_gt?: InputMaybe<Scalars['String']['input']>
  token1_gte?: InputMaybe<Scalars['String']['input']>
  token1_in?: InputMaybe<Array<Scalars['String']['input']>>
  token1_lt?: InputMaybe<Scalars['String']['input']>
  token1_lte?: InputMaybe<Scalars['String']['input']>
  token1_not?: InputMaybe<Scalars['String']['input']>
  token1_not_contains?: InputMaybe<Scalars['String']['input']>
  token1_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token1_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token1_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token1_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token1_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token1_starts_with?: InputMaybe<Scalars['String']['input']>
  token1_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction?: InputMaybe<Scalars['String']['input']>
  transaction_?: InputMaybe<Transaction_Filter>
  transaction_contains?: InputMaybe<Scalars['String']['input']>
  transaction_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_gt?: InputMaybe<Scalars['String']['input']>
  transaction_gte?: InputMaybe<Scalars['String']['input']>
  transaction_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_lt?: InputMaybe<Scalars['String']['input']>
  transaction_lte?: InputMaybe<Scalars['String']['input']>
  transaction_not?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains?: InputMaybe<Scalars['String']['input']>
  transaction_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  transaction_not_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with?: InputMaybe<Scalars['String']['input']>
  transaction_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
}

export enum Swap_OrderBy {
  Amount0 = 'amount0',
  Amount1 = 'amount1',
  AmountUsd = 'amountUSD',
  Id = 'id',
  Liquidity = 'liquidity',
  LogIndex = 'logIndex',
  Origin = 'origin',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  Price = 'price',
  Recipient = 'recipient',
  Sender = 'sender',
  Tick = 'tick',
  Timestamp = 'timestamp',
  Token0 = 'token0',
  Token0Decimals = 'token0__decimals',
  Token0DerivedMatic = 'token0__derivedMatic',
  Token0FeesUsd = 'token0__feesUSD',
  Token0Id = 'token0__id',
  Token0Name = 'token0__name',
  Token0PoolCount = 'token0__poolCount',
  Token0Symbol = 'token0__symbol',
  Token0TotalSupply = 'token0__totalSupply',
  Token0TotalValueLocked = 'token0__totalValueLocked',
  Token0TotalValueLockedUsd = 'token0__totalValueLockedUSD',
  Token0TotalValueLockedUsdUntracked = 'token0__totalValueLockedUSDUntracked',
  Token0TxCount = 'token0__txCount',
  Token0UntrackedVolumeUsd = 'token0__untrackedVolumeUSD',
  Token0Volume = 'token0__volume',
  Token0VolumeUsd = 'token0__volumeUSD',
  Token1 = 'token1',
  Token1Decimals = 'token1__decimals',
  Token1DerivedMatic = 'token1__derivedMatic',
  Token1FeesUsd = 'token1__feesUSD',
  Token1Id = 'token1__id',
  Token1Name = 'token1__name',
  Token1PoolCount = 'token1__poolCount',
  Token1Symbol = 'token1__symbol',
  Token1TotalSupply = 'token1__totalSupply',
  Token1TotalValueLocked = 'token1__totalValueLocked',
  Token1TotalValueLockedUsd = 'token1__totalValueLockedUSD',
  Token1TotalValueLockedUsdUntracked = 'token1__totalValueLockedUSDUntracked',
  Token1TxCount = 'token1__txCount',
  Token1UntrackedVolumeUsd = 'token1__untrackedVolumeUSD',
  Token1Volume = 'token1__volume',
  Token1VolumeUsd = 'token1__volumeUSD',
  Transaction = 'transaction',
  TransactionBlockNumber = 'transaction__blockNumber',
  TransactionGasLimit = 'transaction__gasLimit',
  TransactionGasPrice = 'transaction__gasPrice',
  TransactionId = 'transaction__id',
  TransactionTimestamp = 'transaction__timestamp',
}

export type Tick = {
  __typename?: 'Tick'
  collectedFeesToken0: Scalars['BigDecimal']['output']
  collectedFeesToken1: Scalars['BigDecimal']['output']
  collectedFeesUSD: Scalars['BigDecimal']['output']
  createdAtBlockNumber: Scalars['BigInt']['output']
  createdAtTimestamp: Scalars['BigInt']['output']
  feesUSD: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  liquidityGross: Scalars['BigInt']['output']
  liquidityNet: Scalars['BigInt']['output']
  liquidityProviderCount: Scalars['BigInt']['output']
  pool: Pool
  poolAddress?: Maybe<Scalars['String']['output']>
  price0: Scalars['BigDecimal']['output']
  price1: Scalars['BigDecimal']['output']
  tickIdx: Scalars['BigInt']['output']
  untrackedVolumeUSD: Scalars['BigDecimal']['output']
  volumeToken0: Scalars['BigDecimal']['output']
  volumeToken1: Scalars['BigDecimal']['output']
  volumeUSD: Scalars['BigDecimal']['output']
}

export type TickHourData = {
  __typename?: 'TickHourData'
  feesUSD: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  liquidityGross: Scalars['BigInt']['output']
  liquidityNet: Scalars['BigInt']['output']
  periodStartUnix: Scalars['Int']['output']
  pool: Pool
  tick: Tick
  volumeToken0: Scalars['BigDecimal']['output']
  volumeToken1: Scalars['BigDecimal']['output']
  volumeUSD: Scalars['BigDecimal']['output']
}

export type TickHourData_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<TickHourData_Filter>>>
  feesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  liquidityGross?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidityGross_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidityNet?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidityNet_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<TickHourData_Filter>>>
  periodStartUnix?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_gt?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_gte?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_in?: InputMaybe<Array<Scalars['Int']['input']>>
  periodStartUnix_lt?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_lte?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_not?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_not_in?: InputMaybe<Array<Scalars['Int']['input']>>
  pool?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  tick?: InputMaybe<Scalars['String']['input']>
  tick_?: InputMaybe<Tick_Filter>
  tick_contains?: InputMaybe<Scalars['String']['input']>
  tick_contains_nocase?: InputMaybe<Scalars['String']['input']>
  tick_ends_with?: InputMaybe<Scalars['String']['input']>
  tick_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  tick_gt?: InputMaybe<Scalars['String']['input']>
  tick_gte?: InputMaybe<Scalars['String']['input']>
  tick_in?: InputMaybe<Array<Scalars['String']['input']>>
  tick_lt?: InputMaybe<Scalars['String']['input']>
  tick_lte?: InputMaybe<Scalars['String']['input']>
  tick_not?: InputMaybe<Scalars['String']['input']>
  tick_not_contains?: InputMaybe<Scalars['String']['input']>
  tick_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  tick_not_ends_with?: InputMaybe<Scalars['String']['input']>
  tick_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  tick_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  tick_not_starts_with?: InputMaybe<Scalars['String']['input']>
  tick_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  tick_starts_with?: InputMaybe<Scalars['String']['input']>
  tick_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  volumeToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum TickHourData_OrderBy {
  FeesUsd = 'feesUSD',
  Id = 'id',
  LiquidityGross = 'liquidityGross',
  LiquidityNet = 'liquidityNet',
  PeriodStartUnix = 'periodStartUnix',
  Pool = 'pool',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  Tick = 'tick',
  TickCollectedFeesToken0 = 'tick__collectedFeesToken0',
  TickCollectedFeesToken1 = 'tick__collectedFeesToken1',
  TickCollectedFeesUsd = 'tick__collectedFeesUSD',
  TickCreatedAtBlockNumber = 'tick__createdAtBlockNumber',
  TickCreatedAtTimestamp = 'tick__createdAtTimestamp',
  TickFeesUsd = 'tick__feesUSD',
  TickId = 'tick__id',
  TickLiquidityGross = 'tick__liquidityGross',
  TickLiquidityNet = 'tick__liquidityNet',
  TickLiquidityProviderCount = 'tick__liquidityProviderCount',
  TickPoolAddress = 'tick__poolAddress',
  TickPrice0 = 'tick__price0',
  TickPrice1 = 'tick__price1',
  TickTickIdx = 'tick__tickIdx',
  TickUntrackedVolumeUsd = 'tick__untrackedVolumeUSD',
  TickVolumeToken0 = 'tick__volumeToken0',
  TickVolumeToken1 = 'tick__volumeToken1',
  TickVolumeUsd = 'tick__volumeUSD',
  VolumeToken0 = 'volumeToken0',
  VolumeToken1 = 'volumeToken1',
  VolumeUsd = 'volumeUSD',
}

export type Tick_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Tick_Filter>>>
  collectedFeesToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  collectedFeesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  collectedFeesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  createdAtBlockNumber?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_gt?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_gte?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  createdAtBlockNumber_lt?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_lte?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_not?: InputMaybe<Scalars['BigInt']['input']>
  createdAtBlockNumber_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  createdAtTimestamp?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  createdAtTimestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  createdAtTimestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  feesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  liquidityGross?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidityGross_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidityGross_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidityNet?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidityNet_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidityNet_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidityProviderCount?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  liquidityProviderCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_not?: InputMaybe<Scalars['BigInt']['input']>
  liquidityProviderCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  or?: InputMaybe<Array<InputMaybe<Tick_Filter>>>
  pool?: InputMaybe<Scalars['String']['input']>
  poolAddress?: InputMaybe<Scalars['String']['input']>
  poolAddress_contains?: InputMaybe<Scalars['String']['input']>
  poolAddress_contains_nocase?: InputMaybe<Scalars['String']['input']>
  poolAddress_ends_with?: InputMaybe<Scalars['String']['input']>
  poolAddress_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  poolAddress_gt?: InputMaybe<Scalars['String']['input']>
  poolAddress_gte?: InputMaybe<Scalars['String']['input']>
  poolAddress_in?: InputMaybe<Array<Scalars['String']['input']>>
  poolAddress_lt?: InputMaybe<Scalars['String']['input']>
  poolAddress_lte?: InputMaybe<Scalars['String']['input']>
  poolAddress_not?: InputMaybe<Scalars['String']['input']>
  poolAddress_not_contains?: InputMaybe<Scalars['String']['input']>
  poolAddress_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  poolAddress_not_ends_with?: InputMaybe<Scalars['String']['input']>
  poolAddress_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  poolAddress_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  poolAddress_not_starts_with?: InputMaybe<Scalars['String']['input']>
  poolAddress_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  poolAddress_starts_with?: InputMaybe<Scalars['String']['input']>
  poolAddress_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_?: InputMaybe<Pool_Filter>
  pool_contains?: InputMaybe<Scalars['String']['input']>
  pool_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_gt?: InputMaybe<Scalars['String']['input']>
  pool_gte?: InputMaybe<Scalars['String']['input']>
  pool_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_lt?: InputMaybe<Scalars['String']['input']>
  pool_lte?: InputMaybe<Scalars['String']['input']>
  pool_not?: InputMaybe<Scalars['String']['input']>
  pool_not_contains?: InputMaybe<Scalars['String']['input']>
  pool_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with?: InputMaybe<Scalars['String']['input']>
  pool_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  pool_not_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  pool_starts_with?: InputMaybe<Scalars['String']['input']>
  pool_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  price0?: InputMaybe<Scalars['BigDecimal']['input']>
  price0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  price0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  price0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  price0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  price0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  price0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  price0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  price1?: InputMaybe<Scalars['BigDecimal']['input']>
  price1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  price1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  price1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  price1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  price1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  price1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  price1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  tickIdx?: InputMaybe<Scalars['BigInt']['input']>
  tickIdx_gt?: InputMaybe<Scalars['BigInt']['input']>
  tickIdx_gte?: InputMaybe<Scalars['BigInt']['input']>
  tickIdx_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  tickIdx_lt?: InputMaybe<Scalars['BigInt']['input']>
  tickIdx_lte?: InputMaybe<Scalars['BigInt']['input']>
  tickIdx_not?: InputMaybe<Scalars['BigInt']['input']>
  tickIdx_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  untrackedVolumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken0?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken0_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken0_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken1?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeToken1_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeToken1_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum Tick_OrderBy {
  CollectedFeesToken0 = 'collectedFeesToken0',
  CollectedFeesToken1 = 'collectedFeesToken1',
  CollectedFeesUsd = 'collectedFeesUSD',
  CreatedAtBlockNumber = 'createdAtBlockNumber',
  CreatedAtTimestamp = 'createdAtTimestamp',
  FeesUsd = 'feesUSD',
  Id = 'id',
  LiquidityGross = 'liquidityGross',
  LiquidityNet = 'liquidityNet',
  LiquidityProviderCount = 'liquidityProviderCount',
  Pool = 'pool',
  PoolAddress = 'poolAddress',
  PoolCollectedFeesToken0 = 'pool__collectedFeesToken0',
  PoolCollectedFeesToken1 = 'pool__collectedFeesToken1',
  PoolCollectedFeesUsd = 'pool__collectedFeesUSD',
  PoolCommunityFee = 'pool__communityFee',
  PoolCreatedAtBlockNumber = 'pool__createdAtBlockNumber',
  PoolCreatedAtTimestamp = 'pool__createdAtTimestamp',
  PoolDeployer = 'pool__deployer',
  PoolFee = 'pool__fee',
  PoolFeesToken0 = 'pool__feesToken0',
  PoolFeesToken1 = 'pool__feesToken1',
  PoolFeesUsd = 'pool__feesUSD',
  PoolId = 'pool__id',
  PoolLastMintIndex = 'pool__lastMintIndex',
  PoolLiquidity = 'pool__liquidity',
  PoolLiquidityProviderCount = 'pool__liquidityProviderCount',
  PoolObservationIndex = 'pool__observationIndex',
  PoolPlugin = 'pool__plugin',
  PoolPluginConfig = 'pool__pluginConfig',
  PoolSqrtPrice = 'pool__sqrtPrice',
  PoolTick = 'pool__tick',
  PoolTickSpacing = 'pool__tickSpacing',
  PoolToken0Price = 'pool__token0Price',
  PoolToken1Price = 'pool__token1Price',
  PoolTotalValueLockedMatic = 'pool__totalValueLockedMatic',
  PoolTotalValueLockedToken0 = 'pool__totalValueLockedToken0',
  PoolTotalValueLockedToken1 = 'pool__totalValueLockedToken1',
  PoolTotalValueLockedUsd = 'pool__totalValueLockedUSD',
  PoolTotalValueLockedUsdUntracked = 'pool__totalValueLockedUSDUntracked',
  PoolTxCount = 'pool__txCount',
  PoolUntrackedFeesUsd = 'pool__untrackedFeesUSD',
  PoolUntrackedVolumeUsd = 'pool__untrackedVolumeUSD',
  PoolVolumeToken0 = 'pool__volumeToken0',
  PoolVolumeToken1 = 'pool__volumeToken1',
  PoolVolumeUsd = 'pool__volumeUSD',
  Price0 = 'price0',
  Price1 = 'price1',
  TickIdx = 'tickIdx',
  UntrackedVolumeUsd = 'untrackedVolumeUSD',
  VolumeToken0 = 'volumeToken0',
  VolumeToken1 = 'volumeToken1',
  VolumeUsd = 'volumeUSD',
}

export type Token = {
  __typename?: 'Token'
  decimals: Scalars['BigInt']['output']
  derivedMatic: Scalars['BigDecimal']['output']
  feesUSD: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  name: Scalars['String']['output']
  poolCount: Scalars['BigInt']['output']
  symbol: Scalars['String']['output']
  tokenDayData: Array<TokenDayData>
  totalSupply: Scalars['BigInt']['output']
  totalValueLocked: Scalars['BigDecimal']['output']
  totalValueLockedUSD: Scalars['BigDecimal']['output']
  totalValueLockedUSDUntracked: Scalars['BigDecimal']['output']
  txCount: Scalars['BigInt']['output']
  untrackedVolumeUSD: Scalars['BigDecimal']['output']
  volume: Scalars['BigDecimal']['output']
  volumeUSD: Scalars['BigDecimal']['output']
  whitelistPools: Array<Pool>
}

export type TokenTokenDayDataArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<TokenDayData_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<TokenDayData_Filter>
}

export type TokenWhitelistPoolsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Pool_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Pool_Filter>
}

export type TokenDayData = {
  __typename?: 'TokenDayData'
  close: Scalars['BigDecimal']['output']
  date: Scalars['Int']['output']
  feesUSD: Scalars['BigDecimal']['output']
  high: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  low: Scalars['BigDecimal']['output']
  open: Scalars['BigDecimal']['output']
  priceUSD: Scalars['BigDecimal']['output']
  token: Token
  totalValueLocked: Scalars['BigDecimal']['output']
  totalValueLockedUSD: Scalars['BigDecimal']['output']
  untrackedVolumeUSD: Scalars['BigDecimal']['output']
  volume: Scalars['BigDecimal']['output']
  volumeUSD: Scalars['BigDecimal']['output']
}

export type TokenDayData_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<TokenDayData_Filter>>>
  close?: InputMaybe<Scalars['BigDecimal']['input']>
  close_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  close_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  close_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  close_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  close_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  close_not?: InputMaybe<Scalars['BigDecimal']['input']>
  close_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  date?: InputMaybe<Scalars['Int']['input']>
  date_gt?: InputMaybe<Scalars['Int']['input']>
  date_gte?: InputMaybe<Scalars['Int']['input']>
  date_in?: InputMaybe<Array<Scalars['Int']['input']>>
  date_lt?: InputMaybe<Scalars['Int']['input']>
  date_lte?: InputMaybe<Scalars['Int']['input']>
  date_not?: InputMaybe<Scalars['Int']['input']>
  date_not_in?: InputMaybe<Array<Scalars['Int']['input']>>
  feesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  high?: InputMaybe<Scalars['BigDecimal']['input']>
  high_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  high_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  high_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  high_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  high_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  high_not?: InputMaybe<Scalars['BigDecimal']['input']>
  high_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  low?: InputMaybe<Scalars['BigDecimal']['input']>
  low_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  low_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  low_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  low_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  low_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  low_not?: InputMaybe<Scalars['BigDecimal']['input']>
  low_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  open?: InputMaybe<Scalars['BigDecimal']['input']>
  open_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  open_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  open_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  open_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  open_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  open_not?: InputMaybe<Scalars['BigDecimal']['input']>
  open_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  or?: InputMaybe<Array<InputMaybe<TokenDayData_Filter>>>
  priceUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  priceUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token?: InputMaybe<Scalars['String']['input']>
  token_?: InputMaybe<Token_Filter>
  token_contains?: InputMaybe<Scalars['String']['input']>
  token_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token_ends_with?: InputMaybe<Scalars['String']['input']>
  token_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token_gt?: InputMaybe<Scalars['String']['input']>
  token_gte?: InputMaybe<Scalars['String']['input']>
  token_in?: InputMaybe<Array<Scalars['String']['input']>>
  token_lt?: InputMaybe<Scalars['String']['input']>
  token_lte?: InputMaybe<Scalars['String']['input']>
  token_not?: InputMaybe<Scalars['String']['input']>
  token_not_contains?: InputMaybe<Scalars['String']['input']>
  token_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token_starts_with?: InputMaybe<Scalars['String']['input']>
  token_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  totalValueLocked?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLocked_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLocked_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volume?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volume_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volume_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum TokenDayData_OrderBy {
  Close = 'close',
  Date = 'date',
  FeesUsd = 'feesUSD',
  High = 'high',
  Id = 'id',
  Low = 'low',
  Open = 'open',
  PriceUsd = 'priceUSD',
  Token = 'token',
  TokenDecimals = 'token__decimals',
  TokenDerivedMatic = 'token__derivedMatic',
  TokenFeesUsd = 'token__feesUSD',
  TokenId = 'token__id',
  TokenName = 'token__name',
  TokenPoolCount = 'token__poolCount',
  TokenSymbol = 'token__symbol',
  TokenTotalSupply = 'token__totalSupply',
  TokenTotalValueLocked = 'token__totalValueLocked',
  TokenTotalValueLockedUsd = 'token__totalValueLockedUSD',
  TokenTotalValueLockedUsdUntracked = 'token__totalValueLockedUSDUntracked',
  TokenTxCount = 'token__txCount',
  TokenUntrackedVolumeUsd = 'token__untrackedVolumeUSD',
  TokenVolume = 'token__volume',
  TokenVolumeUsd = 'token__volumeUSD',
  TotalValueLocked = 'totalValueLocked',
  TotalValueLockedUsd = 'totalValueLockedUSD',
  UntrackedVolumeUsd = 'untrackedVolumeUSD',
  Volume = 'volume',
  VolumeUsd = 'volumeUSD',
}

export type TokenHourData = {
  __typename?: 'TokenHourData'
  close: Scalars['BigDecimal']['output']
  feesUSD: Scalars['BigDecimal']['output']
  high: Scalars['BigDecimal']['output']
  id: Scalars['ID']['output']
  low: Scalars['BigDecimal']['output']
  open: Scalars['BigDecimal']['output']
  periodStartUnix: Scalars['Int']['output']
  priceUSD: Scalars['BigDecimal']['output']
  token: Token
  totalValueLocked: Scalars['BigDecimal']['output']
  totalValueLockedUSD: Scalars['BigDecimal']['output']
  untrackedVolumeUSD: Scalars['BigDecimal']['output']
  volume: Scalars['BigDecimal']['output']
  volumeUSD: Scalars['BigDecimal']['output']
}

export type TokenHourData_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<TokenHourData_Filter>>>
  close?: InputMaybe<Scalars['BigDecimal']['input']>
  close_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  close_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  close_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  close_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  close_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  close_not?: InputMaybe<Scalars['BigDecimal']['input']>
  close_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  high?: InputMaybe<Scalars['BigDecimal']['input']>
  high_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  high_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  high_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  high_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  high_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  high_not?: InputMaybe<Scalars['BigDecimal']['input']>
  high_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  low?: InputMaybe<Scalars['BigDecimal']['input']>
  low_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  low_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  low_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  low_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  low_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  low_not?: InputMaybe<Scalars['BigDecimal']['input']>
  low_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  open?: InputMaybe<Scalars['BigDecimal']['input']>
  open_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  open_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  open_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  open_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  open_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  open_not?: InputMaybe<Scalars['BigDecimal']['input']>
  open_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  or?: InputMaybe<Array<InputMaybe<TokenHourData_Filter>>>
  periodStartUnix?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_gt?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_gte?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_in?: InputMaybe<Array<Scalars['Int']['input']>>
  periodStartUnix_lt?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_lte?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_not?: InputMaybe<Scalars['Int']['input']>
  periodStartUnix_not_in?: InputMaybe<Array<Scalars['Int']['input']>>
  priceUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  priceUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  priceUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  token?: InputMaybe<Scalars['String']['input']>
  token_?: InputMaybe<Token_Filter>
  token_contains?: InputMaybe<Scalars['String']['input']>
  token_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token_ends_with?: InputMaybe<Scalars['String']['input']>
  token_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token_gt?: InputMaybe<Scalars['String']['input']>
  token_gte?: InputMaybe<Scalars['String']['input']>
  token_in?: InputMaybe<Array<Scalars['String']['input']>>
  token_lt?: InputMaybe<Scalars['String']['input']>
  token_lte?: InputMaybe<Scalars['String']['input']>
  token_not?: InputMaybe<Scalars['String']['input']>
  token_not_contains?: InputMaybe<Scalars['String']['input']>
  token_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  token_not_ends_with?: InputMaybe<Scalars['String']['input']>
  token_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  token_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  token_not_starts_with?: InputMaybe<Scalars['String']['input']>
  token_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  token_starts_with?: InputMaybe<Scalars['String']['input']>
  token_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  totalValueLocked?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLocked_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLocked_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volume?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volume_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volume_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
}

export enum TokenHourData_OrderBy {
  Close = 'close',
  FeesUsd = 'feesUSD',
  High = 'high',
  Id = 'id',
  Low = 'low',
  Open = 'open',
  PeriodStartUnix = 'periodStartUnix',
  PriceUsd = 'priceUSD',
  Token = 'token',
  TokenDecimals = 'token__decimals',
  TokenDerivedMatic = 'token__derivedMatic',
  TokenFeesUsd = 'token__feesUSD',
  TokenId = 'token__id',
  TokenName = 'token__name',
  TokenPoolCount = 'token__poolCount',
  TokenSymbol = 'token__symbol',
  TokenTotalSupply = 'token__totalSupply',
  TokenTotalValueLocked = 'token__totalValueLocked',
  TokenTotalValueLockedUsd = 'token__totalValueLockedUSD',
  TokenTotalValueLockedUsdUntracked = 'token__totalValueLockedUSDUntracked',
  TokenTxCount = 'token__txCount',
  TokenUntrackedVolumeUsd = 'token__untrackedVolumeUSD',
  TokenVolume = 'token__volume',
  TokenVolumeUsd = 'token__volumeUSD',
  TotalValueLocked = 'totalValueLocked',
  TotalValueLockedUsd = 'totalValueLockedUSD',
  UntrackedVolumeUsd = 'untrackedVolumeUSD',
  Volume = 'volume',
  VolumeUsd = 'volumeUSD',
}

export type Token_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Token_Filter>>>
  decimals?: InputMaybe<Scalars['BigInt']['input']>
  decimals_gt?: InputMaybe<Scalars['BigInt']['input']>
  decimals_gte?: InputMaybe<Scalars['BigInt']['input']>
  decimals_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  decimals_lt?: InputMaybe<Scalars['BigInt']['input']>
  decimals_lte?: InputMaybe<Scalars['BigInt']['input']>
  decimals_not?: InputMaybe<Scalars['BigInt']['input']>
  decimals_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  derivedMatic?: InputMaybe<Scalars['BigDecimal']['input']>
  derivedMatic_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  derivedMatic_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  derivedMatic_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  derivedMatic_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  derivedMatic_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  derivedMatic_not?: InputMaybe<Scalars['BigDecimal']['input']>
  derivedMatic_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  feesUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  feesUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  name?: InputMaybe<Scalars['String']['input']>
  name_contains?: InputMaybe<Scalars['String']['input']>
  name_contains_nocase?: InputMaybe<Scalars['String']['input']>
  name_ends_with?: InputMaybe<Scalars['String']['input']>
  name_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  name_gt?: InputMaybe<Scalars['String']['input']>
  name_gte?: InputMaybe<Scalars['String']['input']>
  name_in?: InputMaybe<Array<Scalars['String']['input']>>
  name_lt?: InputMaybe<Scalars['String']['input']>
  name_lte?: InputMaybe<Scalars['String']['input']>
  name_not?: InputMaybe<Scalars['String']['input']>
  name_not_contains?: InputMaybe<Scalars['String']['input']>
  name_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  name_not_ends_with?: InputMaybe<Scalars['String']['input']>
  name_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  name_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  name_not_starts_with?: InputMaybe<Scalars['String']['input']>
  name_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  name_starts_with?: InputMaybe<Scalars['String']['input']>
  name_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  or?: InputMaybe<Array<InputMaybe<Token_Filter>>>
  poolCount?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  poolCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_not?: InputMaybe<Scalars['BigInt']['input']>
  poolCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  symbol?: InputMaybe<Scalars['String']['input']>
  symbol_contains?: InputMaybe<Scalars['String']['input']>
  symbol_contains_nocase?: InputMaybe<Scalars['String']['input']>
  symbol_ends_with?: InputMaybe<Scalars['String']['input']>
  symbol_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  symbol_gt?: InputMaybe<Scalars['String']['input']>
  symbol_gte?: InputMaybe<Scalars['String']['input']>
  symbol_in?: InputMaybe<Array<Scalars['String']['input']>>
  symbol_lt?: InputMaybe<Scalars['String']['input']>
  symbol_lte?: InputMaybe<Scalars['String']['input']>
  symbol_not?: InputMaybe<Scalars['String']['input']>
  symbol_not_contains?: InputMaybe<Scalars['String']['input']>
  symbol_not_contains_nocase?: InputMaybe<Scalars['String']['input']>
  symbol_not_ends_with?: InputMaybe<Scalars['String']['input']>
  symbol_not_ends_with_nocase?: InputMaybe<Scalars['String']['input']>
  symbol_not_in?: InputMaybe<Array<Scalars['String']['input']>>
  symbol_not_starts_with?: InputMaybe<Scalars['String']['input']>
  symbol_not_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  symbol_starts_with?: InputMaybe<Scalars['String']['input']>
  symbol_starts_with_nocase?: InputMaybe<Scalars['String']['input']>
  tokenDayData_?: InputMaybe<TokenDayData_Filter>
  totalSupply?: InputMaybe<Scalars['BigInt']['input']>
  totalSupply_gt?: InputMaybe<Scalars['BigInt']['input']>
  totalSupply_gte?: InputMaybe<Scalars['BigInt']['input']>
  totalSupply_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  totalSupply_lt?: InputMaybe<Scalars['BigInt']['input']>
  totalSupply_lte?: InputMaybe<Scalars['BigInt']['input']>
  totalSupply_not?: InputMaybe<Scalars['BigInt']['input']>
  totalSupply_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  totalValueLocked?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSDUntracked_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSDUntracked_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLockedUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLockedUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLocked_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  totalValueLocked_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_not?: InputMaybe<Scalars['BigDecimal']['input']>
  totalValueLocked_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  txCount?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_gte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  txCount_lt?: InputMaybe<Scalars['BigInt']['input']>
  txCount_lte?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not?: InputMaybe<Scalars['BigInt']['input']>
  txCount_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  untrackedVolumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  untrackedVolumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  untrackedVolumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volume?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volumeUSD_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volumeUSD_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volume_gt?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_gte?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  volume_lt?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_lte?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_not?: InputMaybe<Scalars['BigDecimal']['input']>
  volume_not_in?: InputMaybe<Array<Scalars['BigDecimal']['input']>>
  whitelistPools?: InputMaybe<Array<Scalars['String']['input']>>
  whitelistPools_?: InputMaybe<Pool_Filter>
  whitelistPools_contains?: InputMaybe<Array<Scalars['String']['input']>>
  whitelistPools_contains_nocase?: InputMaybe<Array<Scalars['String']['input']>>
  whitelistPools_not?: InputMaybe<Array<Scalars['String']['input']>>
  whitelistPools_not_contains?: InputMaybe<Array<Scalars['String']['input']>>
  whitelistPools_not_contains_nocase?: InputMaybe<Array<Scalars['String']['input']>>
}

export enum Token_OrderBy {
  Decimals = 'decimals',
  DerivedMatic = 'derivedMatic',
  FeesUsd = 'feesUSD',
  Id = 'id',
  Name = 'name',
  PoolCount = 'poolCount',
  Symbol = 'symbol',
  TokenDayData = 'tokenDayData',
  TotalSupply = 'totalSupply',
  TotalValueLocked = 'totalValueLocked',
  TotalValueLockedUsd = 'totalValueLockedUSD',
  TotalValueLockedUsdUntracked = 'totalValueLockedUSDUntracked',
  TxCount = 'txCount',
  UntrackedVolumeUsd = 'untrackedVolumeUSD',
  Volume = 'volume',
  VolumeUsd = 'volumeUSD',
  WhitelistPools = 'whitelistPools',
}

export type Transaction = {
  __typename?: 'Transaction'
  blockNumber: Scalars['BigInt']['output']
  burns: Array<Burn>
  collects: Array<Collect>
  flashed: Array<Flash>
  gasLimit: Scalars['BigInt']['output']
  gasPrice: Scalars['BigInt']['output']
  id: Scalars['ID']['output']
  mints: Array<Mint>
  swaps: Array<Swap>
  timestamp: Scalars['BigInt']['output']
}

export type TransactionBurnsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Burn_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Burn_Filter>
}

export type TransactionCollectsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Collect_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Collect_Filter>
}

export type TransactionFlashedArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Flash_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Flash_Filter>
}

export type TransactionMintsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Mint_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Mint_Filter>
}

export type TransactionSwapsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>
  orderBy?: InputMaybe<Swap_OrderBy>
  orderDirection?: InputMaybe<OrderDirection>
  skip?: InputMaybe<Scalars['Int']['input']>
  where?: InputMaybe<Swap_Filter>
}

export type Transaction_Filter = {
  /** Filter for the block changed event. */
  _change_block?: InputMaybe<BlockChangedFilter>
  and?: InputMaybe<Array<InputMaybe<Transaction_Filter>>>
  blockNumber?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_gt?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_gte?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  blockNumber_lt?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_lte?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_not?: InputMaybe<Scalars['BigInt']['input']>
  blockNumber_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  burns_?: InputMaybe<Burn_Filter>
  collects_?: InputMaybe<Collect_Filter>
  flashed_?: InputMaybe<Flash_Filter>
  gasLimit?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_gt?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_gte?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  gasLimit_lt?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_lte?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_not?: InputMaybe<Scalars['BigInt']['input']>
  gasLimit_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  gasPrice?: InputMaybe<Scalars['BigInt']['input']>
  gasPrice_gt?: InputMaybe<Scalars['BigInt']['input']>
  gasPrice_gte?: InputMaybe<Scalars['BigInt']['input']>
  gasPrice_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  gasPrice_lt?: InputMaybe<Scalars['BigInt']['input']>
  gasPrice_lte?: InputMaybe<Scalars['BigInt']['input']>
  gasPrice_not?: InputMaybe<Scalars['BigInt']['input']>
  gasPrice_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  id?: InputMaybe<Scalars['ID']['input']>
  id_gt?: InputMaybe<Scalars['ID']['input']>
  id_gte?: InputMaybe<Scalars['ID']['input']>
  id_in?: InputMaybe<Array<Scalars['ID']['input']>>
  id_lt?: InputMaybe<Scalars['ID']['input']>
  id_lte?: InputMaybe<Scalars['ID']['input']>
  id_not?: InputMaybe<Scalars['ID']['input']>
  id_not_in?: InputMaybe<Array<Scalars['ID']['input']>>
  mints_?: InputMaybe<Mint_Filter>
  or?: InputMaybe<Array<InputMaybe<Transaction_Filter>>>
  swaps_?: InputMaybe<Swap_Filter>
  timestamp?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_gte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
  timestamp_lt?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_lte?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not?: InputMaybe<Scalars['BigInt']['input']>
  timestamp_not_in?: InputMaybe<Array<Scalars['BigInt']['input']>>
}

export enum Transaction_OrderBy {
  BlockNumber = 'blockNumber',
  Burns = 'burns',
  Collects = 'collects',
  Flashed = 'flashed',
  GasLimit = 'gasLimit',
  GasPrice = 'gasPrice',
  Id = 'id',
  Mints = 'mints',
  Swaps = 'swaps',
  Timestamp = 'timestamp',
}

export type _Block_ = {
  __typename?: '_Block_'
  /** The hash of the block */
  hash?: Maybe<Scalars['Bytes']['output']>
  /** The block number */
  number: Scalars['Int']['output']
  /** The hash of the parent block */
  parentHash?: Maybe<Scalars['Bytes']['output']>
  /** Integer representation of the timestamp stored in blocks for the chain */
  timestamp?: Maybe<Scalars['Int']['output']>
}

/** The type for the top-level _meta field */
export type _Meta_ = {
  __typename?: '_Meta_'
  /**
   * Information about a specific subgraph block. The hash of the block
   * will be null if the _meta field has a block constraint that asks for
   * a block number. It will be filled if the _meta field has no block constraint
   * and therefore asks for the latest  block
   *
   */
  block: _Block_
  /** The deployment ID */
  deployment: Scalars['String']['output']
  /** If `true`, the subgraph encountered indexing errors at some past block */
  hasIndexingErrors: Scalars['Boolean']['output']
}

export enum _SubgraphErrorPolicy_ {
  /** Data will be returned even if the subgraph has indexing errors */
  Allow = 'allow',
  /** If the subgraph has indexing errors, data will be omitted. The default. */
  Deny = 'deny',
}

export type AlgebraDayDataFieldsFragment = {
  __typename?: 'AlgebraDayData'
  tvlUSD: string
  txCount: string
  volumeUSD: string
  id: string
  feesUSD: string
  date: number
}

export type AlgebraHourDataFieldsFragment = {
  __typename?: 'AlgebraHourData'
  tvlUSD: string
  txCount: string
  volumeUSD: string
  id: string
  feesUSD: string
  date: number
}

export type AlgebraDayDatasQueryVariables = Exact<{
  from: Scalars['Int']['input']
  to: Scalars['Int']['input']
}>

export type AlgebraDayDatasQuery = {
  __typename?: 'Query'
  algebraDayDatas: Array<{
    __typename?: 'AlgebraDayData'
    tvlUSD: string
    txCount: string
    volumeUSD: string
    id: string
    feesUSD: string
    date: number
  }>
}

export type AlgebraHourDatasQueryVariables = Exact<{
  from: Scalars['Int']['input']
  to: Scalars['Int']['input']
}>

export type AlgebraHourDatasQuery = {
  __typename?: 'Query'
  algebraHourDatas: Array<{
    __typename?: 'AlgebraHourData'
    tvlUSD: string
    txCount: string
    volumeUSD: string
    id: string
    feesUSD: string
    date: number
  }>
}

export type BlockFieldsFragment = { __typename?: 'Block'; number: string; timestamp: string }

export type EternalFarmingsQueryVariables = Exact<{
  pool?: InputMaybe<Scalars['Bytes']['input']>
}>

export type EternalFarmingsQuery = {
  __typename?: 'Query'
  eternalFarmings: Array<{
    __typename?: 'EternalFarming'
    id: string
    reward: string
    bonusReward: string
    rewardRate: string
    bonusRewardRate: string
    rewardToken: string
    bonusRewardToken: string
    isDeactivated?: boolean | null
    nonce: string
    minRangeLength: string
    virtualPool: string
    pool: string
  }>
}

export type DepositsQueryVariables = Exact<{
  owner?: InputMaybe<Scalars['Bytes']['input']>
  pool?: InputMaybe<Scalars['Bytes']['input']>
}>

export type DepositsQuery = {
  __typename?: 'Query'
  deposits: Array<{
    __typename?: 'Deposit'
    eternalFarming?: string | null
    id: string
    liquidity: string
    owner: string
    pool: string
  }>
}

export type ActiveFarmingsQueryVariables = Exact<{ [key: string]: never }>

export type ActiveFarmingsQuery = {
  __typename?: 'Query'
  eternalFarmings: Array<{ __typename?: 'EternalFarming'; pool: string; id: string }>
}

export type UnclaimedRewardsQueryVariables = Exact<{
  owner: Scalars['Bytes']['input']
}>

export type UnclaimedRewardsQuery = {
  __typename?: 'Query'
  rewards: Array<{ __typename?: 'Reward'; id: string; owner: string; amount: string; rewardAddress: string }>
}

export type BundleFieldsFragment = { __typename?: 'Bundle'; id: string; maticPriceUSD: string }

export type NativePriceQueryVariables = Exact<{ [key: string]: never }>

export type NativePriceQuery = {
  __typename?: 'Query'
  bundles: Array<{ __typename?: 'Bundle'; id: string; maticPriceUSD: string }>
}

export type EpochFieldsFragment = {
  __typename?: 'Epoch'
  id: string
  pool: string
  filled: boolean
  totalLiquidity: string
  fillTimestamp: string
}

export type LimitOrderFieldsFragment = {
  __typename?: 'LimitOrder'
  id: string
  placeTimestamp: string
  closeTimestamp: string
  owner: string
  pool: string
  liquidity: string
  initialLiquidity: string
  killedLiquidity: string
  tickLower: string
  tickUpper: string
  zeroToOne: boolean
  killed: boolean
  epoch: {
    __typename?: 'Epoch'
    id: string
    pool: string
    filled: boolean
    totalLiquidity: string
    fillTimestamp: string
  }
}

export type LimitOrdersListQueryVariables = Exact<{
  account?: InputMaybe<Scalars['Bytes']['input']>
}>

export type LimitOrdersListQuery = {
  __typename?: 'Query'
  limitOrders: Array<{
    __typename?: 'LimitOrder'
    id: string
    placeTimestamp: string
    closeTimestamp: string
    owner: string
    pool: string
    liquidity: string
    initialLiquidity: string
    killedLiquidity: string
    tickLower: string
    tickUpper: string
    zeroToOne: boolean
    killed: boolean
    epoch: {
      __typename?: 'Epoch'
      id: string
      pool: string
      filled: boolean
      totalLiquidity: string
      fillTimestamp: string
    }
  }>
}

export type PoolFieldsFragment = {
  __typename?: 'Pool'
  id: string
  fee: string
  sqrtPrice: string
  liquidity: string
  tick: string
  tickSpacing: string
  totalValueLockedUSD: string
  volumeUSD: string
  feesUSD: string
  untrackedFeesUSD: string
  token0Price: string
  token1Price: string
  deployer: string
  token0: {
    __typename?: 'Token'
    id: string
    symbol: string
    name: string
    decimals: string
    derivedMatic: string
    volumeUSD: string
    totalValueLockedUSD: string
    feesUSD: string
    txCount: string
  }
  token1: {
    __typename?: 'Token'
    id: string
    symbol: string
    name: string
    decimals: string
    derivedMatic: string
    volumeUSD: string
    totalValueLockedUSD: string
    feesUSD: string
    txCount: string
  }
}

export type TickFieldsFragment = {
  __typename?: 'Tick'
  tickIdx: string
  liquidityNet: string
  liquidityGross: string
  price0: string
  price1: string
}

export type PoolFeeDataFieldsFragment = { __typename?: 'PoolDayData'; feesUSD: string }

export type PoolDayDataFieldsFragment = {
  __typename?: 'PoolDayData'
  feesUSD: string
  tvlUSD: string
  volumeUSD: string
  id: string
  date: number
  token0Price: string
  token1Price: string
}

export type PoolHourDataFieldsFragment = {
  __typename?: 'PoolHourData'
  feesUSD: string
  tvlUSD: string
  volumeUSD: string
  id: string
  periodStartUnix: number
  token0Price: string
  token1Price: string
}

export type PoolsListQueryVariables = Exact<{ [key: string]: never }>

export type PoolsListQuery = {
  __typename?: 'Query'
  pools: Array<{
    __typename?: 'Pool'
    id: string
    fee: string
    sqrtPrice: string
    liquidity: string
    tick: string
    tickSpacing: string
    totalValueLockedUSD: string
    volumeUSD: string
    feesUSD: string
    untrackedFeesUSD: string
    token0Price: string
    token1Price: string
    deployer: string
    poolDayData: Array<{
      __typename?: 'PoolDayData'
      feesUSD: string
      tvlUSD: string
      volumeUSD: string
      id: string
      date: number
      token0Price: string
      token1Price: string
    }>
    token0: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
    token1: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
  }>
}

export type AllTicksQueryVariables = Exact<{
  poolAddress: Scalars['String']['input']
  skip: Scalars['Int']['input']
}>

export type AllTicksQuery = {
  __typename?: 'Query'
  ticks: Array<{
    __typename?: 'Tick'
    tickIdx: string
    liquidityNet: string
    liquidityGross: string
    price0: string
    price1: string
  }>
}

export type SinglePoolQueryVariables = Exact<{
  poolId: Scalars['ID']['input']
}>

export type SinglePoolQuery = {
  __typename?: 'Query'
  pool?: {
    __typename?: 'Pool'
    id: string
    fee: string
    sqrtPrice: string
    liquidity: string
    tick: string
    tickSpacing: string
    totalValueLockedUSD: string
    volumeUSD: string
    feesUSD: string
    untrackedFeesUSD: string
    token0Price: string
    token1Price: string
    deployer: string
    token0: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
    token1: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
  } | null
}

export type MultiplePoolsQueryVariables = Exact<{
  poolIds?: InputMaybe<Array<Scalars['ID']['input']> | Scalars['ID']['input']>
}>

export type MultiplePoolsQuery = {
  __typename?: 'Query'
  pools: Array<{
    __typename?: 'Pool'
    id: string
    fee: string
    sqrtPrice: string
    liquidity: string
    tick: string
    tickSpacing: string
    totalValueLockedUSD: string
    volumeUSD: string
    feesUSD: string
    untrackedFeesUSD: string
    token0Price: string
    token1Price: string
    deployer: string
    token0: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
    token1: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
  }>
}

export type PoolFeeDataQueryVariables = Exact<{
  poolId?: InputMaybe<Scalars['String']['input']>
}>

export type PoolFeeDataQuery = {
  __typename?: 'Query'
  poolDayDatas: Array<{ __typename?: 'PoolDayData'; feesUSD: string }>
}

export type CustomPoolDeployerQueryVariables = Exact<{
  poolId: Scalars['ID']['input']
}>

export type CustomPoolDeployerQuery = { __typename?: 'Query'; pool?: { __typename?: 'Pool'; deployer: string } | null }

export type PoolDayDatasQueryVariables = Exact<{
  poolId: Scalars['String']['input']
  from: Scalars['Int']['input']
  to: Scalars['Int']['input']
}>

export type PoolDayDatasQuery = {
  __typename?: 'Query'
  poolDayDatas: Array<{
    __typename?: 'PoolDayData'
    date: number
    feesUSD: string
    tvlUSD: string
    volumeUSD: string
    id: string
    token0Price: string
    token1Price: string
    pool: {
      __typename?: 'Pool'
      id: string
      totalValueLockedToken0: string
      totalValueLockedToken1: string
      txCount: string
    }
  }>
}

export type PoolHourDatasQueryVariables = Exact<{
  poolId: Scalars['String']['input']
  from: Scalars['Int']['input']
  to: Scalars['Int']['input']
}>

export type PoolHourDatasQuery = {
  __typename?: 'Query'
  poolHourDatas: Array<{
    __typename?: 'PoolHourData'
    periodStartUnix: number
    feesUSD: string
    tvlUSD: string
    volumeUSD: string
    id: string
    token0Price: string
    token1Price: string
    pool: {
      __typename?: 'Pool'
      id: string
      totalValueLockedToken0: string
      totalValueLockedToken1: string
      txCount: string
    }
  }>
}

export type TokenFieldsFragment = {
  __typename?: 'Token'
  id: string
  symbol: string
  name: string
  decimals: string
  derivedMatic: string
  volumeUSD: string
  totalValueLockedUSD: string
  feesUSD: string
  txCount: string
}

export type SingleTokenQueryVariables = Exact<{
  tokenId: Scalars['ID']['input']
}>

export type SingleTokenQuery = {
  __typename?: 'Query'
  token?: {
    __typename?: 'Token'
    id: string
    symbol: string
    name: string
    decimals: string
    derivedMatic: string
    volumeUSD: string
    totalValueLockedUSD: string
    feesUSD: string
    txCount: string
  } | null
}

export type AllTokensQueryVariables = Exact<{ [key: string]: never }>

export type AllTokensQuery = {
  __typename?: 'Query'
  tokens: Array<{
    __typename?: 'Token'
    id: string
    symbol: string
    name: string
    decimals: string
    derivedMatic: string
    volumeUSD: string
    totalValueLockedUSD: string
    feesUSD: string
    txCount: string
  }>
}

export type TokenDayDataFieldsFragment = {
  __typename?: 'TokenDayData'
  feesUSD: string
  totalValueLockedUSD: string
  volumeUSD: string
  id: string
  date: number
  priceUSD: string
  totalValueLocked: string
}

export type TokenHourDataFieldsFragment = {
  __typename?: 'TokenHourData'
  feesUSD: string
  totalValueLockedUSD: string
  volumeUSD: string
  id: string
  periodStartUnix: number
  priceUSD: string
  totalValueLocked: string
}

export type TokenDayDatasQueryVariables = Exact<{
  token: Scalars['String']['input']
  from: Scalars['Int']['input']
  to: Scalars['Int']['input']
}>

export type TokenDayDatasQuery = {
  __typename?: 'Query'
  tokenDayDatas: Array<{
    __typename?: 'TokenDayData'
    date: number
    feesUSD: string
    totalValueLockedUSD: string
    volumeUSD: string
    id: string
    priceUSD: string
    totalValueLocked: string
    token: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
  }>
}

export type TokenHourDatasQueryVariables = Exact<{
  token: Scalars['String']['input']
  from: Scalars['Int']['input']
  to: Scalars['Int']['input']
}>

export type TokenHourDatasQuery = {
  __typename?: 'Query'
  tokenHourDatas: Array<{
    __typename?: 'TokenHourData'
    periodStartUnix: number
    feesUSD: string
    totalValueLockedUSD: string
    volumeUSD: string
    id: string
    priceUSD: string
    totalValueLocked: string
    token: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
  }>
}

export type MintFieldsFragment = {
  __typename?: 'Mint'
  amount: string
  amount0: string
  amount1: string
  amountUSD?: string | null
  id: string
  origin: string
  timestamp: string
  pool: {
    __typename?: 'Pool'
    id: string
    token0: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
    token1: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
  }
}

export type SwapFieldsFragment = {
  __typename?: 'Swap'
  amount0: string
  amount1: string
  amountUSD: string
  id: string
  origin: string
  timestamp: string
  pool: {
    __typename?: 'Pool'
    id: string
    token0: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
    token1: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
  }
}

export type BurnFieldsFragment = {
  __typename?: 'Burn'
  amount: string
  amount0: string
  amount1: string
  amountUSD?: string | null
  id: string
  origin: string
  timestamp: string
  pool: {
    __typename?: 'Pool'
    id: string
    token0: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
    token1: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
  }
}

export type CollectFieldsFragment = {
  __typename?: 'Collect'
  amount0: string
  amount1: string
  amountUSD?: string | null
  id: string
  owner?: string | null
  timestamp: string
  pool: {
    __typename?: 'Pool'
    id: string
    token0: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
    token1: {
      __typename?: 'Token'
      id: string
      symbol: string
      name: string
      decimals: string
      derivedMatic: string
      volumeUSD: string
      totalValueLockedUSD: string
      feesUSD: string
      txCount: string
    }
  }
}

export type MintTransactionsQueryVariables = Exact<{
  where: Mint_Filter
}>

export type MintTransactionsQuery = {
  __typename?: 'Query'
  mints: Array<{
    __typename?: 'Mint'
    amount: string
    amount0: string
    amount1: string
    amountUSD?: string | null
    id: string
    origin: string
    timestamp: string
    pool: {
      __typename?: 'Pool'
      id: string
      token0: {
        __typename?: 'Token'
        id: string
        symbol: string
        name: string
        decimals: string
        derivedMatic: string
        volumeUSD: string
        totalValueLockedUSD: string
        feesUSD: string
        txCount: string
      }
      token1: {
        __typename?: 'Token'
        id: string
        symbol: string
        name: string
        decimals: string
        derivedMatic: string
        volumeUSD: string
        totalValueLockedUSD: string
        feesUSD: string
        txCount: string
      }
    }
  }>
}

export type SwapTransactionsQueryVariables = Exact<{
  where: Swap_Filter
}>

export type SwapTransactionsQuery = {
  __typename?: 'Query'
  swaps: Array<{
    __typename?: 'Swap'
    amount0: string
    amount1: string
    amountUSD: string
    id: string
    origin: string
    timestamp: string
    pool: {
      __typename?: 'Pool'
      id: string
      token0: {
        __typename?: 'Token'
        id: string
        symbol: string
        name: string
        decimals: string
        derivedMatic: string
        volumeUSD: string
        totalValueLockedUSD: string
        feesUSD: string
        txCount: string
      }
      token1: {
        __typename?: 'Token'
        id: string
        symbol: string
        name: string
        decimals: string
        derivedMatic: string
        volumeUSD: string
        totalValueLockedUSD: string
        feesUSD: string
        txCount: string
      }
    }
  }>
}

export type BurnTransactionsQueryVariables = Exact<{
  where: Burn_Filter
}>

export type BurnTransactionsQuery = {
  __typename?: 'Query'
  burns: Array<{
    __typename?: 'Burn'
    amount: string
    amount0: string
    amount1: string
    amountUSD?: string | null
    id: string
    origin: string
    timestamp: string
    pool: {
      __typename?: 'Pool'
      id: string
      token0: {
        __typename?: 'Token'
        id: string
        symbol: string
        name: string
        decimals: string
        derivedMatic: string
        volumeUSD: string
        totalValueLockedUSD: string
        feesUSD: string
        txCount: string
      }
      token1: {
        __typename?: 'Token'
        id: string
        symbol: string
        name: string
        decimals: string
        derivedMatic: string
        volumeUSD: string
        totalValueLockedUSD: string
        feesUSD: string
        txCount: string
      }
    }
  }>
}

export type CollectTransactionsQueryVariables = Exact<{
  where: Collect_Filter
}>

export type CollectTransactionsQuery = {
  __typename?: 'Query'
  collects: Array<{
    __typename?: 'Collect'
    amount0: string
    amount1: string
    amountUSD?: string | null
    id: string
    owner?: string | null
    timestamp: string
    pool: {
      __typename?: 'Pool'
      id: string
      token0: {
        __typename?: 'Token'
        id: string
        symbol: string
        name: string
        decimals: string
        derivedMatic: string
        volumeUSD: string
        totalValueLockedUSD: string
        feesUSD: string
        txCount: string
      }
      token1: {
        __typename?: 'Token'
        id: string
        symbol: string
        name: string
        decimals: string
        derivedMatic: string
        volumeUSD: string
        totalValueLockedUSD: string
        feesUSD: string
        txCount: string
      }
    }
  }>
}

export const AlgebraDayDataFieldsFragmentDoc = gql`
  fragment AlgebraDayDataFields on AlgebraDayData {
    tvlUSD
    txCount
    volumeUSD
    id
    feesUSD
    date
  }
`
export const AlgebraHourDataFieldsFragmentDoc = gql`
  fragment AlgebraHourDataFields on AlgebraHourData {
    tvlUSD
    txCount
    volumeUSD
    id
    feesUSD
    date
  }
`
export const BlockFieldsFragmentDoc = gql`
  fragment BlockFields on Block {
    number
    timestamp
  }
`
export const BundleFieldsFragmentDoc = gql`
  fragment BundleFields on Bundle {
    id
    maticPriceUSD
  }
`
export const EpochFieldsFragmentDoc = gql`
  fragment EpochFields on Epoch {
    id
    pool
    filled
    totalLiquidity
    fillTimestamp
  }
`
export const LimitOrderFieldsFragmentDoc = gql`
  fragment LimitOrderFields on LimitOrder {
    id
    epoch {
      ...EpochFields
    }
    placeTimestamp
    closeTimestamp
    owner
    pool
    liquidity
    initialLiquidity
    killedLiquidity
    tickLower
    tickUpper
    zeroToOne
    killed
  }
  ${EpochFieldsFragmentDoc}
`
export const TokenFieldsFragmentDoc = gql`
  fragment TokenFields on Token {
    id
    symbol
    name
    decimals
    derivedMatic
    volumeUSD
    totalValueLockedUSD
    feesUSD
    txCount
  }
`
export const PoolFieldsFragmentDoc = gql`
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
  ${TokenFieldsFragmentDoc}
`
export const TickFieldsFragmentDoc = gql`
  fragment TickFields on Tick {
    tickIdx
    liquidityNet
    liquidityGross
    price0
    price1
  }
`
export const PoolFeeDataFieldsFragmentDoc = gql`
  fragment PoolFeeDataFields on PoolDayData {
    feesUSD
  }
`
export const PoolDayDataFieldsFragmentDoc = gql`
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
export const PoolHourDataFieldsFragmentDoc = gql`
  fragment PoolHourDataFields on PoolHourData {
    feesUSD
    tvlUSD
    volumeUSD
    id
    periodStartUnix
    token0Price
    token1Price
  }
`
export const TokenDayDataFieldsFragmentDoc = gql`
  fragment TokenDayDataFields on TokenDayData {
    feesUSD
    totalValueLockedUSD
    volumeUSD
    id
    date
    priceUSD
    totalValueLocked
  }
`
export const TokenHourDataFieldsFragmentDoc = gql`
  fragment TokenHourDataFields on TokenHourData {
    feesUSD
    totalValueLockedUSD
    volumeUSD
    id
    periodStartUnix
    priceUSD
    totalValueLocked
  }
`
export const MintFieldsFragmentDoc = gql`
  fragment MintFields on Mint {
    amount
    amount0
    amount1
    amountUSD
    id
    origin
    pool {
      id
      token0 {
        ...TokenFields
      }
      token1 {
        ...TokenFields
      }
    }
    timestamp
  }
  ${TokenFieldsFragmentDoc}
`
export const SwapFieldsFragmentDoc = gql`
  fragment SwapFields on Swap {
    amount0
    amount1
    amountUSD
    id
    origin
    pool {
      id
      token0 {
        ...TokenFields
      }
      token1 {
        ...TokenFields
      }
    }
    timestamp
  }
  ${TokenFieldsFragmentDoc}
`
export const BurnFieldsFragmentDoc = gql`
  fragment BurnFields on Burn {
    amount
    amount0
    amount1
    amountUSD
    id
    origin
    pool {
      id
      token0 {
        ...TokenFields
      }
      token1 {
        ...TokenFields
      }
    }
    timestamp
  }
  ${TokenFieldsFragmentDoc}
`
export const CollectFieldsFragmentDoc = gql`
  fragment CollectFields on Collect {
    amount0
    amount1
    amountUSD
    id
    owner
    pool {
      id
      token0 {
        ...TokenFields
      }
      token1 {
        ...TokenFields
      }
    }
    timestamp
  }
  ${TokenFieldsFragmentDoc}
`
export const AlgebraDayDatasDocument = gql`
  query AlgebraDayDatas($from: Int!, $to: Int!) {
    algebraDayDatas(where: { date_gt: $from, date_lt: $to }) {
      ...AlgebraDayDataFields
    }
  }
  ${AlgebraDayDataFieldsFragmentDoc}
`

/**
 * __useAlgebraDayDatasQuery__
 *
 * To run a query within a React component, call `useAlgebraDayDatasQuery` and pass it any options that fit your needs.
 * When your component renders, `useAlgebraDayDatasQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAlgebraDayDatasQuery({
 *   variables: {
 *      from: // value for 'from'
 *      to: // value for 'to'
 *   },
 * });
 */
export function useAlgebraDayDatasQuery(
  baseOptions: Apollo.QueryHookOptions<AlgebraDayDatasQuery, AlgebraDayDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<AlgebraDayDatasQuery, AlgebraDayDatasQueryVariables>(AlgebraDayDatasDocument, options)
}
export function useAlgebraDayDatasLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<AlgebraDayDatasQuery, AlgebraDayDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<AlgebraDayDatasQuery, AlgebraDayDatasQueryVariables>(AlgebraDayDatasDocument, options)
}
export type AlgebraDayDatasQueryHookResult = ReturnType<typeof useAlgebraDayDatasQuery>
export type AlgebraDayDatasLazyQueryHookResult = ReturnType<typeof useAlgebraDayDatasLazyQuery>
export type AlgebraDayDatasQueryResult = Apollo.QueryResult<AlgebraDayDatasQuery, AlgebraDayDatasQueryVariables>
export const AlgebraHourDatasDocument = gql`
  query AlgebraHourDatas($from: Int!, $to: Int!) {
    algebraHourDatas(where: { date_gt: $from, date_lt: $to }) {
      ...AlgebraHourDataFields
    }
  }
  ${AlgebraHourDataFieldsFragmentDoc}
`

/**
 * __useAlgebraHourDatasQuery__
 *
 * To run a query within a React component, call `useAlgebraHourDatasQuery` and pass it any options that fit your needs.
 * When your component renders, `useAlgebraHourDatasQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAlgebraHourDatasQuery({
 *   variables: {
 *      from: // value for 'from'
 *      to: // value for 'to'
 *   },
 * });
 */
export function useAlgebraHourDatasQuery(
  baseOptions: Apollo.QueryHookOptions<AlgebraHourDatasQuery, AlgebraHourDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<AlgebraHourDatasQuery, AlgebraHourDatasQueryVariables>(AlgebraHourDatasDocument, options)
}
export function useAlgebraHourDatasLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<AlgebraHourDatasQuery, AlgebraHourDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<AlgebraHourDatasQuery, AlgebraHourDatasQueryVariables>(AlgebraHourDatasDocument, options)
}
export type AlgebraHourDatasQueryHookResult = ReturnType<typeof useAlgebraHourDatasQuery>
export type AlgebraHourDatasLazyQueryHookResult = ReturnType<typeof useAlgebraHourDatasLazyQuery>
export type AlgebraHourDatasQueryResult = Apollo.QueryResult<AlgebraHourDatasQuery, AlgebraHourDatasQueryVariables>
export const EternalFarmingsDocument = gql`
  query EternalFarmings($pool: Bytes) {
    eternalFarmings(where: { pool: $pool }) {
      id
      reward
      bonusReward
      rewardRate
      bonusRewardRate
      rewardToken
      bonusRewardToken
      isDeactivated
      nonce
      minRangeLength
      virtualPool
      pool
    }
  }
`

/**
 * __useEternalFarmingsQuery__
 *
 * To run a query within a React component, call `useEternalFarmingsQuery` and pass it any options that fit your needs.
 * When your component renders, `useEternalFarmingsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEternalFarmingsQuery({
 *   variables: {
 *      pool: // value for 'pool'
 *   },
 * });
 */
export function useEternalFarmingsQuery(
  baseOptions?: Apollo.QueryHookOptions<EternalFarmingsQuery, EternalFarmingsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<EternalFarmingsQuery, EternalFarmingsQueryVariables>(EternalFarmingsDocument, options)
}
export function useEternalFarmingsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<EternalFarmingsQuery, EternalFarmingsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<EternalFarmingsQuery, EternalFarmingsQueryVariables>(EternalFarmingsDocument, options)
}
export type EternalFarmingsQueryHookResult = ReturnType<typeof useEternalFarmingsQuery>
export type EternalFarmingsLazyQueryHookResult = ReturnType<typeof useEternalFarmingsLazyQuery>
export type EternalFarmingsQueryResult = Apollo.QueryResult<EternalFarmingsQuery, EternalFarmingsQueryVariables>
export const DepositsDocument = gql`
  query Deposits($owner: Bytes, $pool: Bytes) {
    deposits(where: { owner: $owner, pool: $pool }) {
      eternalFarming
      id
      liquidity
      owner
      pool
    }
  }
`

/**
 * __useDepositsQuery__
 *
 * To run a query within a React component, call `useDepositsQuery` and pass it any options that fit your needs.
 * When your component renders, `useDepositsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useDepositsQuery({
 *   variables: {
 *      owner: // value for 'owner'
 *      pool: // value for 'pool'
 *   },
 * });
 */
export function useDepositsQuery(baseOptions?: Apollo.QueryHookOptions<DepositsQuery, DepositsQueryVariables>) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<DepositsQuery, DepositsQueryVariables>(DepositsDocument, options)
}
export function useDepositsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<DepositsQuery, DepositsQueryVariables>) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<DepositsQuery, DepositsQueryVariables>(DepositsDocument, options)
}
export type DepositsQueryHookResult = ReturnType<typeof useDepositsQuery>
export type DepositsLazyQueryHookResult = ReturnType<typeof useDepositsLazyQuery>
export type DepositsQueryResult = Apollo.QueryResult<DepositsQuery, DepositsQueryVariables>
export const ActiveFarmingsDocument = gql`
  query ActiveFarmings {
    eternalFarmings(where: { isDeactivated: false }) {
      pool
      id
    }
  }
`

/**
 * __useActiveFarmingsQuery__
 *
 * To run a query within a React component, call `useActiveFarmingsQuery` and pass it any options that fit your needs.
 * When your component renders, `useActiveFarmingsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useActiveFarmingsQuery({
 *   variables: {
 *   },
 * });
 */
export function useActiveFarmingsQuery(
  baseOptions?: Apollo.QueryHookOptions<ActiveFarmingsQuery, ActiveFarmingsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<ActiveFarmingsQuery, ActiveFarmingsQueryVariables>(ActiveFarmingsDocument, options)
}
export function useActiveFarmingsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<ActiveFarmingsQuery, ActiveFarmingsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<ActiveFarmingsQuery, ActiveFarmingsQueryVariables>(ActiveFarmingsDocument, options)
}
export type ActiveFarmingsQueryHookResult = ReturnType<typeof useActiveFarmingsQuery>
export type ActiveFarmingsLazyQueryHookResult = ReturnType<typeof useActiveFarmingsLazyQuery>
export type ActiveFarmingsQueryResult = Apollo.QueryResult<ActiveFarmingsQuery, ActiveFarmingsQueryVariables>
export const UnclaimedRewardsDocument = gql`
  query UnclaimedRewards($owner: Bytes!) {
    rewards(where: { owner: $owner, amount_gt: 0 }) {
      id
      owner
      amount
      rewardAddress
    }
  }
`

/**
 * __useUnclaimedRewardsQuery__
 *
 * To run a query within a React component, call `useUnclaimedRewardsQuery` and pass it any options that fit your needs.
 * When your component renders, `useUnclaimedRewardsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUnclaimedRewardsQuery({
 *   variables: {
 *      owner: // value for 'owner'
 *   },
 * });
 */
export function useUnclaimedRewardsQuery(
  baseOptions: Apollo.QueryHookOptions<UnclaimedRewardsQuery, UnclaimedRewardsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<UnclaimedRewardsQuery, UnclaimedRewardsQueryVariables>(UnclaimedRewardsDocument, options)
}
export function useUnclaimedRewardsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<UnclaimedRewardsQuery, UnclaimedRewardsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<UnclaimedRewardsQuery, UnclaimedRewardsQueryVariables>(UnclaimedRewardsDocument, options)
}
export type UnclaimedRewardsQueryHookResult = ReturnType<typeof useUnclaimedRewardsQuery>
export type UnclaimedRewardsLazyQueryHookResult = ReturnType<typeof useUnclaimedRewardsLazyQuery>
export type UnclaimedRewardsQueryResult = Apollo.QueryResult<UnclaimedRewardsQuery, UnclaimedRewardsQueryVariables>
export const NativePriceDocument = gql`
  query NativePrice {
    bundles {
      ...BundleFields
    }
  }
  ${BundleFieldsFragmentDoc}
`

/**
 * __useNativePriceQuery__
 *
 * To run a query within a React component, call `useNativePriceQuery` and pass it any options that fit your needs.
 * When your component renders, `useNativePriceQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useNativePriceQuery({
 *   variables: {
 *   },
 * });
 */
export function useNativePriceQuery(
  baseOptions?: Apollo.QueryHookOptions<NativePriceQuery, NativePriceQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<NativePriceQuery, NativePriceQueryVariables>(NativePriceDocument, options)
}
export function useNativePriceLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<NativePriceQuery, NativePriceQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<NativePriceQuery, NativePriceQueryVariables>(NativePriceDocument, options)
}
export type NativePriceQueryHookResult = ReturnType<typeof useNativePriceQuery>
export type NativePriceLazyQueryHookResult = ReturnType<typeof useNativePriceLazyQuery>
export type NativePriceQueryResult = Apollo.QueryResult<NativePriceQuery, NativePriceQueryVariables>
export const LimitOrdersListDocument = gql`
  query LimitOrdersList($account: Bytes) {
    limitOrders(where: { owner: $account }) {
      ...LimitOrderFields
    }
  }
  ${LimitOrderFieldsFragmentDoc}
`

/**
 * __useLimitOrdersListQuery__
 *
 * To run a query within a React component, call `useLimitOrdersListQuery` and pass it any options that fit your needs.
 * When your component renders, `useLimitOrdersListQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useLimitOrdersListQuery({
 *   variables: {
 *      account: // value for 'account'
 *   },
 * });
 */
export function useLimitOrdersListQuery(
  baseOptions?: Apollo.QueryHookOptions<LimitOrdersListQuery, LimitOrdersListQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<LimitOrdersListQuery, LimitOrdersListQueryVariables>(LimitOrdersListDocument, options)
}
export function useLimitOrdersListLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<LimitOrdersListQuery, LimitOrdersListQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<LimitOrdersListQuery, LimitOrdersListQueryVariables>(LimitOrdersListDocument, options)
}
export type LimitOrdersListQueryHookResult = ReturnType<typeof useLimitOrdersListQuery>
export type LimitOrdersListLazyQueryHookResult = ReturnType<typeof useLimitOrdersListLazyQuery>
export type LimitOrdersListQueryResult = Apollo.QueryResult<LimitOrdersListQuery, LimitOrdersListQueryVariables>
export const PoolsListDocument = gql`
  query PoolsList {
    pools {
      ...PoolFields
      poolDayData(first: 1, orderBy: date, orderDirection: desc) {
        ...PoolDayDataFields
      }
    }
  }
  ${PoolFieldsFragmentDoc}
  ${PoolDayDataFieldsFragmentDoc}
`

/**
 * __usePoolsListQuery__
 *
 * To run a query within a React component, call `usePoolsListQuery` and pass it any options that fit your needs.
 * When your component renders, `usePoolsListQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePoolsListQuery({
 *   variables: {
 *   },
 * });
 */
export function usePoolsListQuery(baseOptions?: Apollo.QueryHookOptions<PoolsListQuery, PoolsListQueryVariables>) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<PoolsListQuery, PoolsListQueryVariables>(PoolsListDocument, options)
}
export function usePoolsListLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<PoolsListQuery, PoolsListQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<PoolsListQuery, PoolsListQueryVariables>(PoolsListDocument, options)
}
export type PoolsListQueryHookResult = ReturnType<typeof usePoolsListQuery>
export type PoolsListLazyQueryHookResult = ReturnType<typeof usePoolsListLazyQuery>
export type PoolsListQueryResult = Apollo.QueryResult<PoolsListQuery, PoolsListQueryVariables>
export const AllTicksDocument = gql`
  query allTicks($poolAddress: String!, $skip: Int!) {
    ticks(first: 1000, skip: $skip, where: { poolAddress: $poolAddress }, orderBy: tickIdx) {
      ...TickFields
    }
  }
  ${TickFieldsFragmentDoc}
`

/**
 * __useAllTicksQuery__
 *
 * To run a query within a React component, call `useAllTicksQuery` and pass it any options that fit your needs.
 * When your component renders, `useAllTicksQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAllTicksQuery({
 *   variables: {
 *      poolAddress: // value for 'poolAddress'
 *      skip: // value for 'skip'
 *   },
 * });
 */
export function useAllTicksQuery(baseOptions: Apollo.QueryHookOptions<AllTicksQuery, AllTicksQueryVariables>) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<AllTicksQuery, AllTicksQueryVariables>(AllTicksDocument, options)
}
export function useAllTicksLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<AllTicksQuery, AllTicksQueryVariables>) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<AllTicksQuery, AllTicksQueryVariables>(AllTicksDocument, options)
}
export type AllTicksQueryHookResult = ReturnType<typeof useAllTicksQuery>
export type AllTicksLazyQueryHookResult = ReturnType<typeof useAllTicksLazyQuery>
export type AllTicksQueryResult = Apollo.QueryResult<AllTicksQuery, AllTicksQueryVariables>
export const SinglePoolDocument = gql`
  query SinglePool($poolId: ID!) {
    pool(id: $poolId) {
      ...PoolFields
    }
  }
  ${PoolFieldsFragmentDoc}
`

/**
 * __useSinglePoolQuery__
 *
 * To run a query within a React component, call `useSinglePoolQuery` and pass it any options that fit your needs.
 * When your component renders, `useSinglePoolQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSinglePoolQuery({
 *   variables: {
 *      poolId: // value for 'poolId'
 *   },
 * });
 */
export function useSinglePoolQuery(baseOptions: Apollo.QueryHookOptions<SinglePoolQuery, SinglePoolQueryVariables>) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<SinglePoolQuery, SinglePoolQueryVariables>(SinglePoolDocument, options)
}
export function useSinglePoolLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<SinglePoolQuery, SinglePoolQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<SinglePoolQuery, SinglePoolQueryVariables>(SinglePoolDocument, options)
}
export type SinglePoolQueryHookResult = ReturnType<typeof useSinglePoolQuery>
export type SinglePoolLazyQueryHookResult = ReturnType<typeof useSinglePoolLazyQuery>
export type SinglePoolQueryResult = Apollo.QueryResult<SinglePoolQuery, SinglePoolQueryVariables>
export const MultiplePoolsDocument = gql`
  query MultiplePools($poolIds: [ID!]) {
    pools(where: { id_in: $poolIds }) {
      ...PoolFields
    }
  }
  ${PoolFieldsFragmentDoc}
`

/**
 * __useMultiplePoolsQuery__
 *
 * To run a query within a React component, call `useMultiplePoolsQuery` and pass it any options that fit your needs.
 * When your component renders, `useMultiplePoolsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMultiplePoolsQuery({
 *   variables: {
 *      poolIds: // value for 'poolIds'
 *   },
 * });
 */
export function useMultiplePoolsQuery(
  baseOptions?: Apollo.QueryHookOptions<MultiplePoolsQuery, MultiplePoolsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<MultiplePoolsQuery, MultiplePoolsQueryVariables>(MultiplePoolsDocument, options)
}
export function useMultiplePoolsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<MultiplePoolsQuery, MultiplePoolsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<MultiplePoolsQuery, MultiplePoolsQueryVariables>(MultiplePoolsDocument, options)
}
export type MultiplePoolsQueryHookResult = ReturnType<typeof useMultiplePoolsQuery>
export type MultiplePoolsLazyQueryHookResult = ReturnType<typeof useMultiplePoolsLazyQuery>
export type MultiplePoolsQueryResult = Apollo.QueryResult<MultiplePoolsQuery, MultiplePoolsQueryVariables>
export const PoolFeeDataDocument = gql`
  query PoolFeeData($poolId: String) {
    poolDayDatas(where: { pool: $poolId }, orderBy: date, orderDirection: desc) {
      ...PoolFeeDataFields
    }
  }
  ${PoolFeeDataFieldsFragmentDoc}
`

/**
 * __usePoolFeeDataQuery__
 *
 * To run a query within a React component, call `usePoolFeeDataQuery` and pass it any options that fit your needs.
 * When your component renders, `usePoolFeeDataQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePoolFeeDataQuery({
 *   variables: {
 *      poolId: // value for 'poolId'
 *   },
 * });
 */
export function usePoolFeeDataQuery(
  baseOptions?: Apollo.QueryHookOptions<PoolFeeDataQuery, PoolFeeDataQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<PoolFeeDataQuery, PoolFeeDataQueryVariables>(PoolFeeDataDocument, options)
}
export function usePoolFeeDataLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<PoolFeeDataQuery, PoolFeeDataQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<PoolFeeDataQuery, PoolFeeDataQueryVariables>(PoolFeeDataDocument, options)
}
export type PoolFeeDataQueryHookResult = ReturnType<typeof usePoolFeeDataQuery>
export type PoolFeeDataLazyQueryHookResult = ReturnType<typeof usePoolFeeDataLazyQuery>
export type PoolFeeDataQueryResult = Apollo.QueryResult<PoolFeeDataQuery, PoolFeeDataQueryVariables>
export const CustomPoolDeployerDocument = gql`
  query CustomPoolDeployer($poolId: ID!) {
    pool(id: $poolId) {
      deployer
    }
  }
`

/**
 * __useCustomPoolDeployerQuery__
 *
 * To run a query within a React component, call `useCustomPoolDeployerQuery` and pass it any options that fit your needs.
 * When your component renders, `useCustomPoolDeployerQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCustomPoolDeployerQuery({
 *   variables: {
 *      poolId: // value for 'poolId'
 *   },
 * });
 */
export function useCustomPoolDeployerQuery(
  baseOptions: Apollo.QueryHookOptions<CustomPoolDeployerQuery, CustomPoolDeployerQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<CustomPoolDeployerQuery, CustomPoolDeployerQueryVariables>(CustomPoolDeployerDocument, options)
}
export function useCustomPoolDeployerLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<CustomPoolDeployerQuery, CustomPoolDeployerQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<CustomPoolDeployerQuery, CustomPoolDeployerQueryVariables>(
    CustomPoolDeployerDocument,
    options,
  )
}
export type CustomPoolDeployerQueryHookResult = ReturnType<typeof useCustomPoolDeployerQuery>
export type CustomPoolDeployerLazyQueryHookResult = ReturnType<typeof useCustomPoolDeployerLazyQuery>
export type CustomPoolDeployerQueryResult = Apollo.QueryResult<
  CustomPoolDeployerQuery,
  CustomPoolDeployerQueryVariables
>
export const PoolDayDatasDocument = gql`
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
  ${PoolDayDataFieldsFragmentDoc}
`

/**
 * __usePoolDayDatasQuery__
 *
 * To run a query within a React component, call `usePoolDayDatasQuery` and pass it any options that fit your needs.
 * When your component renders, `usePoolDayDatasQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePoolDayDatasQuery({
 *   variables: {
 *      poolId: // value for 'poolId'
 *      from: // value for 'from'
 *      to: // value for 'to'
 *   },
 * });
 */
export function usePoolDayDatasQuery(
  baseOptions: Apollo.QueryHookOptions<PoolDayDatasQuery, PoolDayDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<PoolDayDatasQuery, PoolDayDatasQueryVariables>(PoolDayDatasDocument, options)
}
export function usePoolDayDatasLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<PoolDayDatasQuery, PoolDayDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<PoolDayDatasQuery, PoolDayDatasQueryVariables>(PoolDayDatasDocument, options)
}
export type PoolDayDatasQueryHookResult = ReturnType<typeof usePoolDayDatasQuery>
export type PoolDayDatasLazyQueryHookResult = ReturnType<typeof usePoolDayDatasLazyQuery>
export type PoolDayDatasQueryResult = Apollo.QueryResult<PoolDayDatasQuery, PoolDayDatasQueryVariables>
export const PoolHourDatasDocument = gql`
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
      ...PoolHourDataFields
    }
  }
  ${PoolHourDataFieldsFragmentDoc}
`

/**
 * __usePoolHourDatasQuery__
 *
 * To run a query within a React component, call `usePoolHourDatasQuery` and pass it any options that fit your needs.
 * When your component renders, `usePoolHourDatasQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePoolHourDatasQuery({
 *   variables: {
 *      poolId: // value for 'poolId'
 *      from: // value for 'from'
 *      to: // value for 'to'
 *   },
 * });
 */
export function usePoolHourDatasQuery(
  baseOptions: Apollo.QueryHookOptions<PoolHourDatasQuery, PoolHourDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<PoolHourDatasQuery, PoolHourDatasQueryVariables>(PoolHourDatasDocument, options)
}
export function usePoolHourDatasLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<PoolHourDatasQuery, PoolHourDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<PoolHourDatasQuery, PoolHourDatasQueryVariables>(PoolHourDatasDocument, options)
}
export type PoolHourDatasQueryHookResult = ReturnType<typeof usePoolHourDatasQuery>
export type PoolHourDatasLazyQueryHookResult = ReturnType<typeof usePoolHourDatasLazyQuery>
export type PoolHourDatasQueryResult = Apollo.QueryResult<PoolHourDatasQuery, PoolHourDatasQueryVariables>
export const SingleTokenDocument = gql`
  query SingleToken($tokenId: ID!) {
    token(id: $tokenId) {
      ...TokenFields
    }
  }
  ${TokenFieldsFragmentDoc}
`

/**
 * __useSingleTokenQuery__
 *
 * To run a query within a React component, call `useSingleTokenQuery` and pass it any options that fit your needs.
 * When your component renders, `useSingleTokenQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSingleTokenQuery({
 *   variables: {
 *      tokenId: // value for 'tokenId'
 *   },
 * });
 */
export function useSingleTokenQuery(baseOptions: Apollo.QueryHookOptions<SingleTokenQuery, SingleTokenQueryVariables>) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<SingleTokenQuery, SingleTokenQueryVariables>(SingleTokenDocument, options)
}
export function useSingleTokenLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<SingleTokenQuery, SingleTokenQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<SingleTokenQuery, SingleTokenQueryVariables>(SingleTokenDocument, options)
}
export type SingleTokenQueryHookResult = ReturnType<typeof useSingleTokenQuery>
export type SingleTokenLazyQueryHookResult = ReturnType<typeof useSingleTokenLazyQuery>
export type SingleTokenQueryResult = Apollo.QueryResult<SingleTokenQuery, SingleTokenQueryVariables>
export const AllTokensDocument = gql`
  query AllTokens {
    tokens {
      ...TokenFields
    }
  }
  ${TokenFieldsFragmentDoc}
`

/**
 * __useAllTokensQuery__
 *
 * To run a query within a React component, call `useAllTokensQuery` and pass it any options that fit your needs.
 * When your component renders, `useAllTokensQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAllTokensQuery({
 *   variables: {
 *   },
 * });
 */
export function useAllTokensQuery(baseOptions?: Apollo.QueryHookOptions<AllTokensQuery, AllTokensQueryVariables>) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<AllTokensQuery, AllTokensQueryVariables>(AllTokensDocument, options)
}
export function useAllTokensLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<AllTokensQuery, AllTokensQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<AllTokensQuery, AllTokensQueryVariables>(AllTokensDocument, options)
}
export type AllTokensQueryHookResult = ReturnType<typeof useAllTokensQuery>
export type AllTokensLazyQueryHookResult = ReturnType<typeof useAllTokensLazyQuery>
export type AllTokensQueryResult = Apollo.QueryResult<AllTokensQuery, AllTokensQueryVariables>
export const TokenDayDatasDocument = gql`
  query TokenDayDatas($token: String!, $from: Int!, $to: Int!) {
    tokenDayDatas(orderBy: date, orderDirection: asc, where: { token: $token, date_gt: $from, date_lt: $to }) {
      date
      token {
        ...TokenFields
      }
      ...TokenDayDataFields
    }
  }
  ${TokenFieldsFragmentDoc}
  ${TokenDayDataFieldsFragmentDoc}
`

/**
 * __useTokenDayDatasQuery__
 *
 * To run a query within a React component, call `useTokenDayDatasQuery` and pass it any options that fit your needs.
 * When your component renders, `useTokenDayDatasQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useTokenDayDatasQuery({
 *   variables: {
 *      token: // value for 'token'
 *      from: // value for 'from'
 *      to: // value for 'to'
 *   },
 * });
 */
export function useTokenDayDatasQuery(
  baseOptions: Apollo.QueryHookOptions<TokenDayDatasQuery, TokenDayDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<TokenDayDatasQuery, TokenDayDatasQueryVariables>(TokenDayDatasDocument, options)
}
export function useTokenDayDatasLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<TokenDayDatasQuery, TokenDayDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<TokenDayDatasQuery, TokenDayDatasQueryVariables>(TokenDayDatasDocument, options)
}
export type TokenDayDatasQueryHookResult = ReturnType<typeof useTokenDayDatasQuery>
export type TokenDayDatasLazyQueryHookResult = ReturnType<typeof useTokenDayDatasLazyQuery>
export type TokenDayDatasQueryResult = Apollo.QueryResult<TokenDayDatasQuery, TokenDayDatasQueryVariables>
export const TokenHourDatasDocument = gql`
  query TokenHourDatas($token: String!, $from: Int!, $to: Int!) {
    tokenHourDatas(
      orderBy: periodStartUnix
      orderDirection: asc
      where: { token: $token, periodStartUnix_gt: $from, periodStartUnix_lt: $to }
    ) {
      periodStartUnix
      token {
        ...TokenFields
      }
      ...TokenHourDataFields
    }
  }
  ${TokenFieldsFragmentDoc}
  ${TokenHourDataFieldsFragmentDoc}
`

/**
 * __useTokenHourDatasQuery__
 *
 * To run a query within a React component, call `useTokenHourDatasQuery` and pass it any options that fit your needs.
 * When your component renders, `useTokenHourDatasQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useTokenHourDatasQuery({
 *   variables: {
 *      token: // value for 'token'
 *      from: // value for 'from'
 *      to: // value for 'to'
 *   },
 * });
 */
export function useTokenHourDatasQuery(
  baseOptions: Apollo.QueryHookOptions<TokenHourDatasQuery, TokenHourDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<TokenHourDatasQuery, TokenHourDatasQueryVariables>(TokenHourDatasDocument, options)
}
export function useTokenHourDatasLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<TokenHourDatasQuery, TokenHourDatasQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<TokenHourDatasQuery, TokenHourDatasQueryVariables>(TokenHourDatasDocument, options)
}
export type TokenHourDatasQueryHookResult = ReturnType<typeof useTokenHourDatasQuery>
export type TokenHourDatasLazyQueryHookResult = ReturnType<typeof useTokenHourDatasLazyQuery>
export type TokenHourDatasQueryResult = Apollo.QueryResult<TokenHourDatasQuery, TokenHourDatasQueryVariables>
export const MintTransactionsDocument = gql`
  query MintTransactions($where: Mint_filter!) {
    mints(where: $where) {
      ...MintFields
    }
  }
  ${MintFieldsFragmentDoc}
`

/**
 * __useMintTransactionsQuery__
 *
 * To run a query within a React component, call `useMintTransactionsQuery` and pass it any options that fit your needs.
 * When your component renders, `useMintTransactionsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMintTransactionsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useMintTransactionsQuery(
  baseOptions: Apollo.QueryHookOptions<MintTransactionsQuery, MintTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<MintTransactionsQuery, MintTransactionsQueryVariables>(MintTransactionsDocument, options)
}
export function useMintTransactionsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<MintTransactionsQuery, MintTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<MintTransactionsQuery, MintTransactionsQueryVariables>(MintTransactionsDocument, options)
}
export type MintTransactionsQueryHookResult = ReturnType<typeof useMintTransactionsQuery>
export type MintTransactionsLazyQueryHookResult = ReturnType<typeof useMintTransactionsLazyQuery>
export type MintTransactionsQueryResult = Apollo.QueryResult<MintTransactionsQuery, MintTransactionsQueryVariables>
export const SwapTransactionsDocument = gql`
  query SwapTransactions($where: Swap_filter!) {
    swaps(where: $where) {
      ...SwapFields
    }
  }
  ${SwapFieldsFragmentDoc}
`

/**
 * __useSwapTransactionsQuery__
 *
 * To run a query within a React component, call `useSwapTransactionsQuery` and pass it any options that fit your needs.
 * When your component renders, `useSwapTransactionsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSwapTransactionsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useSwapTransactionsQuery(
  baseOptions: Apollo.QueryHookOptions<SwapTransactionsQuery, SwapTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<SwapTransactionsQuery, SwapTransactionsQueryVariables>(SwapTransactionsDocument, options)
}
export function useSwapTransactionsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<SwapTransactionsQuery, SwapTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<SwapTransactionsQuery, SwapTransactionsQueryVariables>(SwapTransactionsDocument, options)
}
export type SwapTransactionsQueryHookResult = ReturnType<typeof useSwapTransactionsQuery>
export type SwapTransactionsLazyQueryHookResult = ReturnType<typeof useSwapTransactionsLazyQuery>
export type SwapTransactionsQueryResult = Apollo.QueryResult<SwapTransactionsQuery, SwapTransactionsQueryVariables>
export const BurnTransactionsDocument = gql`
  query BurnTransactions($where: Burn_filter!) {
    burns(where: $where) {
      ...BurnFields
    }
  }
  ${BurnFieldsFragmentDoc}
`

/**
 * __useBurnTransactionsQuery__
 *
 * To run a query within a React component, call `useBurnTransactionsQuery` and pass it any options that fit your needs.
 * When your component renders, `useBurnTransactionsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useBurnTransactionsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useBurnTransactionsQuery(
  baseOptions: Apollo.QueryHookOptions<BurnTransactionsQuery, BurnTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<BurnTransactionsQuery, BurnTransactionsQueryVariables>(BurnTransactionsDocument, options)
}
export function useBurnTransactionsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<BurnTransactionsQuery, BurnTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<BurnTransactionsQuery, BurnTransactionsQueryVariables>(BurnTransactionsDocument, options)
}
export type BurnTransactionsQueryHookResult = ReturnType<typeof useBurnTransactionsQuery>
export type BurnTransactionsLazyQueryHookResult = ReturnType<typeof useBurnTransactionsLazyQuery>
export type BurnTransactionsQueryResult = Apollo.QueryResult<BurnTransactionsQuery, BurnTransactionsQueryVariables>
export const CollectTransactionsDocument = gql`
  query CollectTransactions($where: Collect_filter!) {
    collects(where: $where) {
      ...CollectFields
    }
  }
  ${CollectFieldsFragmentDoc}
`

/**
 * __useCollectTransactionsQuery__
 *
 * To run a query within a React component, call `useCollectTransactionsQuery` and pass it any options that fit your needs.
 * When your component renders, `useCollectTransactionsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCollectTransactionsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useCollectTransactionsQuery(
  baseOptions: Apollo.QueryHookOptions<CollectTransactionsQuery, CollectTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useQuery<CollectTransactionsQuery, CollectTransactionsQueryVariables>(
    CollectTransactionsDocument,
    options,
  )
}
export function useCollectTransactionsLazyQuery(
  baseOptions?: Apollo.LazyQueryHookOptions<CollectTransactionsQuery, CollectTransactionsQueryVariables>,
) {
  const options = { ...defaultOptions, ...baseOptions }
  return Apollo.useLazyQuery<CollectTransactionsQuery, CollectTransactionsQueryVariables>(
    CollectTransactionsDocument,
    options,
  )
}
export type CollectTransactionsQueryHookResult = ReturnType<typeof useCollectTransactionsQuery>
export type CollectTransactionsLazyQueryHookResult = ReturnType<typeof useCollectTransactionsLazyQuery>
export type CollectTransactionsQueryResult = Apollo.QueryResult<
  CollectTransactionsQuery,
  CollectTransactionsQueryVariables
>
