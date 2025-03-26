import Skeleton from '@/components/skeleton'
import { formatAmount } from '@/lib/utils'
import { Crowdsale } from '@/state/crowdsale/types'

interface IdoFinanceComponentProps {
  crowdsale: Crowdsale
}

export function IdoFinanceComponent({ crowdsale }: IdoFinanceComponentProps) {
  // Get token symbols for display
  const offeringSymbol = crowdsale?.offeringToken?.symbol || 'Token'
  const paymentSymbol = crowdsale?.paymentToken?.symbol || 'ETH'

  // Define the rows to display
  const getTableRows = () => {
    const rows = [
      {
        label: 'TOTAL COMMITTED',
        value: crowdsale ? `${formatAmount(crowdsale?.commitmentsTotal || '0')} ${paymentSymbol}` : null,
        show: true,
      },
      {
        label: 'YOUR COMMITMENT',
        value:
          crowdsale?.account && parseFloat(crowdsale?.account?.commitment || '0') > 0
            ? `${formatAmount(crowdsale?.account?.commitment)} ${paymentSymbol}`
            : 'N/A',
        show: !!crowdsale?.account,
      },
      {
        label: 'YOUR TOKENS TO RECEIVE',
        value:
          crowdsale?.account && parseFloat(crowdsale?.account?.tokenAmount || '0') > 0
            ? `${formatAmount(crowdsale?.account?.tokenAmount)} ${offeringSymbol}`
            : null,
        show: !!crowdsale?.account && parseFloat(crowdsale?.account?.tokenAmount || '0') > 0,
      },
      {
        label: 'TOKENS CLAIMED',
        value:
          crowdsale?.account && parseFloat(crowdsale?.account?.claimed || '0') > 0
            ? `${formatAmount(crowdsale?.account?.claimed)} ${offeringSymbol}`
            : null,
        show: !!crowdsale?.account && parseFloat(crowdsale?.account?.claimed || '0') > 0,
      },
      {
        label: `PRICE PER ${offeringSymbol}`,
        value: crowdsale ? `${formatAmount(crowdsale?.rate)} ${paymentSymbol}` : null,
        show: true,
      },
      {
        label: 'FUNDING GOAL',
        value: crowdsale ? `${formatAmount(crowdsale?.goal)} ${paymentSymbol}` : null,
        show: true,
      },
      {
        label: 'MAXIMUM DISTRIBUTION',
        value: crowdsale ? `${formatAmount(crowdsale?.totalTokens || '0')} ${offeringSymbol}` : null,
        show: true,
      },
    ]

    return rows.filter(row => row.show)
  }

  const tableRows = getTableRows()

  return (
    <div className='my-2 space-y-3'>
      {/* Financial details table */}
      <div className='overflow-hidden rounded-lg bg-neutral-800'>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[300px]'>
            <tbody>
              {tableRows.map((row, index) => (
                <tr key={row.label} className={index < tableRows.length - 1 ? 'border-b border-neutral-700' : ''}>
                  <td className='p-1.5 text-[10px] text-neutral-400 sm:p-3 sm:text-xs'>{row.label}</td>
                  <td className='p-1.5 text-right text-[11px] font-bold sm:p-3 sm:text-sm'>
                    {row.value !== null ? (
                      row.value
                    ) : (
                      <div className='flex w-full justify-end'>
                        <Skeleton className='h-5 w-20 bg-neutral-700' />
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Whitelist information */}
      {crowdsale?.usePointList && (
        <div className='rounded-lg bg-neutral-800/50 p-2 sm:p-3'>
          <div className='flex flex-wrap items-center justify-between gap-1 sm:gap-2'>
            <div className='flex items-center gap-1 text-[10px] sm:gap-1.5 sm:text-xs'>
              <span className='text-neutral-400'>Whitelist Status:</span>
              {crowdsale?.account?.isWhitelisted !== undefined ? (
                crowdsale?.account?.isWhitelisted ? (
                  <span className='rounded-full bg-green-900/30 px-1 py-0.5 text-[10px] font-medium text-green-400 sm:text-xs'>
                    Whitelisted
                  </span>
                ) : (
                  <span className='rounded-full bg-red-900/30 px-1 py-0.5 text-[10px] font-medium text-red-400 sm:text-xs'>
                    Not Whitelisted
                  </span>
                )
              ) : (
                <Skeleton className='h-4 w-20 rounded-full bg-neutral-700' />
              )}
            </div>
          </div>

          {crowdsale?.account?.isWhitelisted && crowdsale?.account?.allocationAmount && (
            <div className='mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-neutral-700 pt-1.5 text-[10px] sm:mt-2 sm:gap-x-3 sm:pt-2 sm:text-xs'>
              <div className='flex items-center gap-1 sm:gap-1.5'>
                <span className='text-neutral-400'>Total Allocation:</span>
                <span className='font-medium text-primary-400'>
                  {formatAmount(crowdsale?.account?.allocationAmount)} {paymentSymbol}
                </span>
              </div>

              {parseFloat(crowdsale?.account?.commitment) > 0 && (
                <div className='flex items-center gap-1 sm:gap-1.5'>
                  <span className='text-neutral-400'>Remaining:</span>
                  <span className='font-medium text-primary-400'>
                    {formatAmount(crowdsale?.account?.allocationRemaining)} {paymentSymbol}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
