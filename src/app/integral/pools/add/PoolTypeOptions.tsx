import { Paragraph, TextHeading } from '@/components/typography'
import { usePoolTypes } from '@/hooks/integral/usePoolTypes'
import { cn } from '@/lib/utils'

interface UsePoolTypesProps {
  pairType: string
  setPairType: (pairType: string) => void
}
export function PoolTypeOptions({ pairType, setPairType }: UsePoolTypesProps) {
  const poolTypes = usePoolTypes({ pairType, setPairType })
  return (
    <div className={cn('rounded-xl border border-neutral-700 bg-transparent')}>
      {poolTypes.map((ele, idx) => (
        <div
          className={cn(
            'flex cursor-pointer items-center gap-4 border-b border-neutral-700 p-6 first:rounded-t-xl last:rounded-b-xl last:border-0',
            ele.active && 'bg-primary-950 bg-opacity-50',
          )}
          key={`selector-${idx}`}
          onClick={() => ele.onClickHandler()}
        >
          {ele.active ? (
            <div className='h-5 w-5 rounded-full bg-primary-600 p-1.5'>
              <div className='h-2 w-2 rounded-full bg-white' />
            </div>
          ) : (
            <div className='h-5 w-5 rounded-full border border-neutral-600' />
          )}
          <div className='flex flex-1 flex-col gap-1'>
            <TextHeading>{ele.title}</TextHeading>
            <Paragraph className='text-sm'>{ele.description}</Paragraph>
          </div>
        </div>
      ))}
    </div>
  )
}
