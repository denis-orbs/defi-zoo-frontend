import NextImage from '@/components/image/NextImage'
import { Paragraph } from '@/components/typography'
import { formatAmount } from '@/lib/utils'

type TokenAmountRowProps = {
  logoURI?: string
  symbol?: string
  amount: number | string
}

function TokenAmountRow({ logoURI, symbol, amount }: TokenAmountRowProps) {
  return (
    <div className='flex items-start justify-between gap-2'>
      <div className='flex items-start justify-start gap-2'>
        {logoURI && logoURI.trim() !== '' && (
          <NextImage className='size-4 rounded-full' src={logoURI} alt={symbol} width={16} height={16} />
        )}
        <span>{formatAmount(amount || 0)}</span>
      </div>
      <Paragraph>{symbol}</Paragraph>
    </div>
  )
}

export default TokenAmountRow
