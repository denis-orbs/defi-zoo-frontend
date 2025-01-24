import dayjs from 'dayjs'
import { useTranslations } from 'next-intl'
import { useCallback, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useAccount } from 'wagmi'

import { CONTRACTS } from '@/config'
import { TXN_STATUS } from '@/constant'
import { rewardEarnedAbi } from '@/constant/abi'
import useWallet from '@/hooks/useWallet'
import { callMulti, readCall } from '@/lib/contractActions'
import { getTheContract, getVeDistContract, getVeNFTContract, getVoterContract } from '@/lib/contracts'
import { truncateEthAddress } from '@/lib/helper'
import { fromWei, toWei } from '@/lib/utils'
import { useTxn } from '@/stateV1/transactions/hooks'

export const useCreateLock = () => {
  const [pending, setPending] = useState(false)
  const { account, chainId } = useWallet()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const t = useTranslations()

  const handleCreate = useCallback(
    async (amount, date, isPermanent, callback) => {
      const key = uuidv4()
      const approveuuid = uuidv4()
      const createuuid = uuidv4()
      const unlockString = dayjs(date).format('MMM D, YYYY')
      const unlockTime = dayjs(date).diff(dayjs(), 'second')
      const theContract = getTheContract(chainId)
      const veTHEaddress = CONTRACTS.protocolToken[chainId]
      setPending(true)
      const allowance = await readCall(theContract, 'allowance', [account, veTHEaddress])
      const isApproved = fromWei(allowance).gte(amount)
      startTxn({
        key,
        title: t('Lock your THE'),
        transactions: {
          ...(!isApproved && {
            [approveuuid]: {
              desc: `${t('Approve')} THE`,
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          [createuuid]: {
            desc: t('Lock your THE until [date]', { date: unlockString }),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })

      if (!isApproved) {
        const isSuccess = await writeTxn(key, approveuuid, theContract, 'approve', [
          veTHEaddress,
          toWei(amount).toFixed(0),
        ])
        if (!isSuccess) {
          setPending(false)
          return
        }
      }

      const veTHEContract = getVeNFTContract(chainId)
      const params = [toWei(amount).toFixed(0), unlockTime, isPermanent]
      const isSuccess = await writeTxn(key, createuuid, veTHEContract, 'createLock', params)
      if (!isSuccess) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Lock Successful',
      })
      callback()
      setPending(false)
    },
    [account, chainId, startTxn, writeTxn, endTxn, t],
  )

  return { onCreateLock: handleCreate, pending }
}

export const useExtendLock = () => {
  const [pending, setPending] = useState(false)
  const { startTxn, endTxn, writeTxn } = useTxn()
  const { chainId } = useWallet()
  const t = useTranslations()

  const onExtend = useCallback(
    async (veTheId, selectedDate, isPermanent, callback) => {
      const key = uuidv4()
      const extenduuid = uuidv4()

      const unlockTime = dayjs(selectedDate).diff(dayjs(), 'second') + 100
      startTxn({
        key,
        title: t('Extend Lock Duration'),
        transactions: {
          [extenduuid]: {
            desc: t('Extend Lock Duration'),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })
      const veTHEContract = getVeNFTContract(chainId)

      setPending(true)
      const params = [veTheId, unlockTime, isPermanent]
      if (!(await writeTxn(key, extenduuid, veTHEContract, 'increaseUnlockTime', params))) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Extend Successful',
      })
      setPending(false)
      callback()
    },
    [startTxn, endTxn, writeTxn, chainId, t],
  )

  return { onExtend, pending }
}

export const useIncreaseLock = () => {
  const [pending, setPending] = useState(false)
  const { account, chainId } = useWallet()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const t = useTranslations()

  const onIncreaseAmount = useCallback(
    async (id, amount, callback) => {
      const key = uuidv4()
      const approveuuid = uuidv4()
      const increaseuuid = uuidv4()
      const theContract = getTheContract(chainId)
      const veTHEaddress = CONTRACTS.veNFT[chainId]

      setPending(true)

      const allowance = await readCall(theContract, 'allowance', [account, veTHEaddress])
      const isApproved = fromWei(allowance).gte(amount)
      startTxn({
        key,
        title: t('Increase Lock Amount'),
        transactions: {
          ...(!isApproved && {
            [approveuuid]: {
              desc: `${t('Approve')} THE`,
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          [increaseuuid]: {
            desc: 'Increase Lock Amount',
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })
      if (!isApproved) {
        if (!(await writeTxn(key, approveuuid, theContract, 'approve', [veTHEaddress, toWei(amount).toFixed(0)]))) {
          setPending(false)
          return
        }
      }
      const veTHEContract = getVeNFTContract(chainId)
      const params = [id, toWei(amount).toFixed(0)]
      if (!(await writeTxn(key, increaseuuid, veTHEContract, 'increaseAmount', params))) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Increase Successful',
      })
      callback()
      setPending(false)
    },
    [account, chainId, startTxn, writeTxn, endTxn, t],
  )

  return { onIncreaseAmount, pending }
}

export const useMerge = () => {
  const [pending, setPending] = useState(false)
  const { chainId } = useWallet()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const t = useTranslations()

  const onMerge = useCallback(
    async (from, to, callback) => {
      if (!from) return
      const key = uuidv4()
      const resetuuid = uuidv4()
      const rebaseuuid = uuidv4()
      const mergeuuid = uuidv4()
      startTxn({
        key,
        title: t('Merge veTHE'),
        transactions: {
          ...(from.voted && {
            [resetuuid]: {
              desc: t('Reset Votes'),
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          ...(from.rebase_amount.gt(0) && {
            [rebaseuuid]: {
              desc: t('Claim Rebase'),
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          [mergeuuid]: {
            desc: t('Merge veTHE #[id1] to veTHE #[id2]', { id1: from.id, id2: to.id }),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })

      setPending(true)

      if (from.voted) {
        const voterContract = getVoterContract(chainId)
        if (!(await writeTxn(key, resetuuid, voterContract, 'reset', [from.id]))) {
          setPending(false)
          return
        }
      }

      if (from.rebase_amount.gt(0)) {
        const veDistContract = getVeDistContract(chainId)
        if (!(await writeTxn(key, rebaseuuid, veDistContract, 'claim', [from.id]))) {
          setPending(false)
          return
        }
      }

      const veTHEContract = getVeNFTContract(chainId)
      const params = [from.id, to.id]
      if (!(await writeTxn(key, mergeuuid, veTHEContract, 'merge', params))) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Merge Successful',
      })
      callback()
      setPending(false)
    },
    [chainId, startTxn, writeTxn, endTxn, t],
  )

  return { onMerge, pending }
}

export const useSplit = () => {
  const [pending, setPending] = useState(false)
  const { chainId } = useWallet()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const t = useTranslations()

  const onSplit = useCallback(
    async (from, weights, callback) => {
      if (!from) return
      const key = uuidv4()
      const resetuuid = uuidv4()
      const rebaseuuid = uuidv4()
      const splituuid = uuidv4()
      startTxn({
        key,
        title: t('Split veTHE #[id]', { id: from.id }),
        transactions: {
          ...(from.voted && {
            [resetuuid]: {
              desc: t('Reset Votes'),
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          ...(from.rebase_amount.gt(0) && {
            [rebaseuuid]: {
              desc: t('Claim Rebase'),
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          [splituuid]: {
            desc: t('Split veTHE'),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })

      setPending(true)

      if (from.voted) {
        const voterContract = getVoterContract(chainId)
        if (!(await writeTxn(key, resetuuid, voterContract, 'reset', [from.id]))) {
          setPending(false)
          return
        }
      }

      if (from.rebase_amount.gt(0)) {
        const veDistContract = getVeDistContract(chainId)
        if (!(await writeTxn(key, rebaseuuid, veDistContract, 'claim', [from.id]))) {
          setPending(false)
          return
        }
      }

      const veTHEContract = getVeNFTContract(chainId)
      const params = [weights, from.id]
      if (!(await writeTxn(key, splituuid, veTHEContract, 'split', params))) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Split Successful',
      })
      callback()
      setPending(false)
    },
    [chainId, startTxn, writeTxn, endTxn, t],
  )

  return { onSplit, pending }
}

export const useTransfer = () => {
  const [pending, setPending] = useState(false)
  const { account, chainId } = useWallet()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const t = useTranslations()

  const onTransfer = useCallback(
    async (from, to, callback) => {
      const key = uuidv4()
      const resetuuid = uuidv4()
      const transferuuid = uuidv4()
      startTxn({
        key,
        title: t('Transfer veTHE'),
        transactions: {
          ...(from.voted && {
            [resetuuid]: {
              desc: t('Reset Votes'),
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          [transferuuid]: {
            desc: t('Transfer veTHE #[id]', { id: from.id }),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })

      setPending(true)

      if (from.voted) {
        const voterContract = getVoterContract(chainId)
        if (!(await writeTxn(key, resetuuid, voterContract, 'reset', [from.id]))) {
          setPending(false)
          return
        }
      }

      const veTHEContract = getVeNFTContract(chainId)
      const params = [account, to, from.id]
      if (!(await writeTxn(key, transferuuid, veTHEContract, 'transferFrom', params))) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Transfer Successful',
      })
      callback()
      setPending(false)
    },
    [account, chainId, startTxn, writeTxn, endTxn, t],
  )

  return { onTransfer, pending }
}

export const useWithdrawLock = () => {
  const [pending, setPending] = useState(false)
  const { startTxn, endTxn, writeTxn } = useTxn()
  const { chainId } = useWallet()
  const t = useTranslations()

  const onWithdrawLock = useCallback(
    async (veThe, callback) => {
      const key = uuidv4()
      const resetuuid = uuidv4()
      const withdrawuuid = uuidv4()
      startTxn({
        key,
        title: t('Withdraw veTHE [id]', { id: veThe.id }),
        transactions: {
          ...(veThe.voted && {
            [resetuuid]: {
              desc: t('Reset Votes'),
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          [withdrawuuid]: {
            desc: t('Withdraw veTHE [id]', { id: veThe.id }),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })

      setPending(true)

      const params = [veThe.id]
      if (veThe.voted) {
        const voterContract = getVoterContract(chainId)
        if (!(await writeTxn(key, resetuuid, voterContract, 'reset', params))) {
          setPending(false)
          return
        }
      }

      const veTHEContract = getVeNFTContract(chainId)
      if (!(await writeTxn(key, withdrawuuid, veTHEContract, 'withdraw', params))) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Withdraw Successful',
      })
      setPending(false)
      callback()
    },
    [startTxn, endTxn, writeTxn, chainId, t],
  )

  return { onWithdrawLock, pending }
}

export const useDelegate = () => {
  const [pending, setPending] = useState(false)
  const { account, chainId } = useWallet()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const veTHEContract = getVeNFTContract(chainId)
  const t = useTranslations()

  const handleDelegate = useCallback(
    async (id, to) => {
      const isUndelegate = to.toLowerCase() === account.toLowerCase()
      const key = uuidv4()
      const transferuuid = uuidv4()

      startTxn({
        key,
        title: `${isUndelegate ? t('Undelegate') : t('Delegate')} veOCX #${id}`,
        transactions: {
          [transferuuid]: {
            desc: `${t('Delegate')} veOCX #${id} ${t('to')} ${truncateEthAddress(to)}`,
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })
      setPending(true)
      const isSuccess = await writeTxn(key, transferuuid, veTHEContract, 'delegate', [id, to], account)
      if (!isSuccess) {
        setPending(false)
        return
      }
      endTxn({
        key,
        final: `${isUndelegate ? t('Undelegate') : t('Delegate')} ${t('Successful')}`,
      })
      setPending(false)
    },
    [startTxn, endTxn, writeTxn, account, veTHEContract, t],
  )

  return { onDelegate: handleDelegate, pending }
}

export const useVote = () => {
  const [pending, setPending] = useState(false)
  const { startTxn, endTxn, writeTxn } = useTxn()
  const { chainId } = useWallet()
  const t = useTranslations()

  const handleVote = useCallback(
    async (votes, callback) => {
      const key = uuidv4()
      const voteuuid = uuidv4()
      startTxn({
        key,
        title: t('Cast Votes'),
        transactions: {
          [voteuuid]: {
            desc: t('Cast Votes'),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })

      for (let i = 0; i < Object.keys(votes).length; i++) {
        const votekey = Object.keys(votes)[i]
        if (isNaN(Number(votes[votekey])) || Number(votes[votekey]) === 0) {
          delete votes[votekey]
        }
      }
      const tokens = Object.keys(votes)
      const voteCounts = Object.values(votes)
      const voterContract = getVoterContract(chainId)

      setPending(true)
      const params = [tokens, voteCounts]
      const isSuccess = await writeTxn(key, voteuuid, voterContract, 'vote', params)
      if (!isSuccess) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Vote Successful',
      })
      callback()
      setPending(false)
    },
    [startTxn, endTxn, writeTxn, chainId, t],
  )

  return { onVote: handleVote, pending }
}

export const useReset = () => {
  const [pending, setPending] = useState(false)
  const { startTxn, endTxn, writeTxn } = useTxn()
  const { chainId } = useWallet()
  const t = useTranslations()

  const handleReset = useCallback(
    async callback => {
      const key = uuidv4()
      const resetuuid = uuidv4()
      startTxn({
        key,
        title: t('Reset Votes'),
        transactions: {
          [resetuuid]: {
            desc: t('Reset Votes'),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })
      const voterContract = getVoterContract(chainId)

      setPending(true)
      const isSuccess = await writeTxn(key, resetuuid, voterContract, 'reset')
      if (!isSuccess) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Reset Successful',
      })
      callback()
      setPending(false)
    },
    [startTxn, endTxn, writeTxn, chainId, t],
  )

  return { onReset: handleReset, pending }
}

export const usePoke = () => {
  const [pending, setPending] = useState(false)
  const { startTxn, endTxn, writeTxn } = useTxn()
  const { chainId } = useWallet()
  const t = useTranslations()

  const handlePoke = useCallback(
    async callback => {
      const key = uuidv4()
      const pokeuuid = uuidv4()
      startTxn({
        key,
        title: t('Revote'),
        transactions: {
          [pokeuuid]: {
            desc: t('Revote'),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })
      const voterContract = getVoterContract(chainId)

      setPending(true)
      const isSuccess = await writeTxn(key, pokeuuid, voterContract, 'poke')
      if (!isSuccess) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Revote Successful',
      })
      callback()
      setPending(false)
    },
    [startTxn, endTxn, writeTxn, chainId, t],
  )

  return { onPoke: handlePoke, pending }
}

export const useClaimBribes = () => {
  const [pending, setPending] = useState(false)
  const { account, chainId } = useWallet()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const t = useTranslations()

  const handleClaimBribes = useCallback(
    async (pool, callback) => {
      const key = uuidv4()

      const rewardEarnedContract = '0x1ec88f8c3d95a6ba0560c1aa6c184e334b2c1692'
      // fees claim
      const callsFees = pool.rewards.map(reward => ({
        address: rewardEarnedContract,
        abi: rewardEarnedAbi,
        functionName: 'earned',
        args: [pool.gauge.fee, reward.address, account],
        chainId,
      }))
      const callsBribes = pool.rewards.map(reward => ({
        address: rewardEarnedContract,
        abi: rewardEarnedAbi,
        functionName: 'earned',
        args: [pool.gauge.bribe, reward.address, account],
        chainId,
      }))
      const [resFees, resBribes] = await Promise.all([callMulti(callsFees), callMulti(callsBribes)])
      const feeTokens = []
      resFees.forEach((item, index) => {
        const rewardTokenAddress = pool.rewards[index].address.toLowerCase()
        if (Number(item) > 0) feeTokens.push(rewardTokenAddress)
      })
      const bribeTokens = []
      resBribes.forEach((item, index) => {
        const rewardTokenAddress = pool.rewards[index].address.toLowerCase()
        if (Number(item) > 0) bribeTokens.push(rewardTokenAddress)
      })
      const result = {}
      const bribesuuid = uuidv4()
      const feeuuid = uuidv4()
      if (bribeTokens.length > 0) {
        result[bribesuuid] = {
          desc: t('Claim Incentives'),
          status: TXN_STATUS.START,
          hash: null,
        }
      }
      if (feeTokens.length > 0) {
        result[feeuuid] = {
          desc: t('Claim Fees'),
          status: TXN_STATUS.START,
          hash: null,
        }
      }
      startTxn({
        key,
        title: t('Claim Incentives + Fees'),
        transactions: result,
      })
      setPending(true)
      const voterContract = getVoterContract(chainId)
      if (bribeTokens.length > 0) {
        const params = [[pool.gauge.bribe], [bribeTokens]]
        const isSuccess = await writeTxn(key, bribesuuid, voterContract, 'claimBribes', params)
        if (!isSuccess) {
          setPending(false)
          return
        }
      }
      if (feeTokens.length > 0) {
        const params = [[pool.gauge.fee], [feeTokens]]
        const isSuccess = await writeTxn(key, feeuuid, voterContract, 'claimFees', params)
        if (!isSuccess) {
          setPending(false)
          return
        }
      }
      endTxn({
        key,
        final: 'Claim Successful',
      })
      setPending(false)
      callback()
    },
    [account, startTxn, endTxn, writeTxn, chainId, t],
  )

  return { onClaimBribes: handleClaimBribes, pending }
}

export const useClaimRebase = () => {
  const [pending, setPending] = useState(false)
  const { chainId } = useWallet()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const t = useTranslations()

  const handleClaimRebase = useCallback(
    async (veTHE, callback) => {
      const key = uuidv4()
      const veClaimuuid = uuidv4()
      startTxn({
        key,
        title: t('Claim Rebase'),
        transactions: {
          [veClaimuuid]: {
            desc: t('Claim Rebase'),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })
      const veDist = getVeDistContract(chainId)
      const params = [veTHE.id]
      setPending(true)
      const isSuccess = await writeTxn(key, veClaimuuid, veDist, 'claim', params)
      if (!isSuccess) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Claim Successful',
      })
      setPending(false)
      callback()
    },
    [chainId, startTxn, endTxn, writeTxn, t],
  )

  return { onClaimRebase: handleClaimRebase, pending }
}

export const useClaimAll = () => {
  const [pending, setPending] = useState(false)
  const { chainId } = useWallet()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const t = useTranslations()

  const handleClaimAll = useCallback(
    async (veRewards, veTHEs, callback) => {
      const key = uuidv4()
      const bribesuuid = uuidv4()
      const feeuuid = uuidv4()
      const veuuid = uuidv4()
      // claim bribes
      const bribeRewards = veRewards.filter(item => item.isBribeExist)
      const feeRewards = veRewards.filter(item => item.isFeeExist)
      const txns = {
        ...(bribeRewards.length > 0 && {
          [bribesuuid]: {
            desc: t('Claim Incentives'),
            status: TXN_STATUS.START,
            hash: null,
          },
        }),
        ...(feeRewards.length > 0 && {
          [feeuuid]: {
            desc: t('Claim Fees'),
            status: TXN_STATUS.START,
            hash: null,
          },
        }),
        ...(veTHEs.length > 0 && {
          [veuuid]: {
            desc: t('Claim Rebases'),
            status: TXN_STATUS.START,
            hash: null,
          },
        }),
      }
      startTxn({
        key,
        title: 'Claim All',
        transactions: txns,
      })

      setPending(true)
      const veDistContract = getVeDistContract(chainId)
      const voterContract = getVoterContract(chainId)
      // claim bribes
      if (bribeRewards.length > 0) {
        const bribes = bribeRewards.map(item => item.gauge.bribe)
        const bribeTokens = bribeRewards.map(item => item.rewards.map(token => token.address))
        const bribeParams = [bribes, bribeTokens]
        const isSuccess = await writeTxn(key, bribesuuid, voterContract, 'claimBribes', bribeParams)
        if (!isSuccess) {
          setPending(false)
          return
        }
      }

      // Claim Fees
      if (feeRewards.length > 0) {
        const fees = feeRewards.map(item => item.gauge.fee)
        const feeTokens = feeRewards.map(item => item.rewards.map(token => token.address))
        const feeParams = [fees, feeTokens]
        const isSuccess = await writeTxn(key, feeuuid, voterContract, 'claimFees', feeParams)
        if (!isSuccess) {
          setPending(false)
          return
        }
      }
      if (veTHEs.length > 0) {
        const params = veTHEs.map(ele => ele.id)
        const isSuccess = await writeTxn(key, veuuid, veDistContract, 'claim_many', [params])
        if (!isSuccess) {
          setPending(false)
          return
        }
      }

      endTxn({
        key,
        final: 'Claimed All Rewards',
      })
      setPending(false)
      callback()
    },
    [startTxn, endTxn, writeTxn, chainId, t],
  )

  return { onClaimAll: handleClaimAll, pending }
}

export const useUnlockPermanent = () => {
  const [pending, setPending] = useState(false)
  const { chainId } = useAccount()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const t = useTranslations()

  const onUnlock = useCallback(
    async (id, callback) => {
      const key = uuidv4()
      const unlockuuid = uuidv4()

      startTxn({
        key,
        title: t('Unlock Permanent veTHE #[id]', { id }),
        transactions: {
          [unlockuuid]: {
            desc: t('Start Unlock Time'),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })

      setPending(true)
      const veTHEContract = getVeNFTContract(chainId)
      const params = [id]

      if (!(await writeTxn(key, unlockuuid, veTHEContract, 'unlockPermanent', params))) {
        setPending(false)
        return
      }

      endTxn({
        key,
        final: 'Permalock Undone',
      })

      callback?.()
      setPending(false)
    },
    [chainId, startTxn, writeTxn, endTxn, t],
  )

  return { onUnlock, pending }
}
