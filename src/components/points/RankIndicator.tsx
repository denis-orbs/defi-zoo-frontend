import { cn } from '@/lib/utils'

interface RankIndicatorProps {
  rank: number
  className?: string
}

export default function RankIndicator({ rank, className }: RankIndicatorProps) {
  const getCircleColor = (_rank: number) => {
    switch (_rank) {
      case 1:
        return 'bg-yellow-300/50 border border-yellow-300'
      case 2:
        return 'bg-gray-300/50 border border-gray-300'
      case 3:
        return 'bg-amber-600/50 border border-amber-300'
      default:
        return 'bg-gray-800/50 border border-gray-300'
    }
  }
  const getFillterColor = (_rank: number) => {
    switch (_rank) {
      case 1:
        return '#FFCE00'
      case 2:
        return '#D8D8D8'
      case 3:
        return '#EAA77A'
      default:
        return '#979AB9'
    }
  }

  return (
    <div
      className={cn(
        'relative flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium text-white',
        getCircleColor(rank),
        className,
      )}
    >
      <svg
        width='24'
        height='24'
        viewBox='0 0 24 24'
        fill='none'
        xmlns='http://www.w3.org/2000/svg'
        className='absolute top-[50%] z-0 -translate-y-[50%]'
      >
        <path
          d='M13.6097 0.886787C14.5055 0.385307 15.6377 0.688667 16.1627 1.57076C16.7917 2.62753 17.721 3.16408 18.9506 3.18043C19.9771 3.194 20.806 4.02288 20.8196 5.04936C20.8359 6.27904 21.3725 7.20832 22.4292 7.83728C23.3114 8.36232 23.6148 9.49448 23.1134 10.3903C22.5126 11.4634 22.5126 12.5364 23.1134 13.6095C23.6148 14.5053 23.3114 15.6375 22.4292 16.1626C21.3725 16.7914 20.8359 17.7208 20.8196 18.9504C20.806 19.977 19.9771 20.8058 18.9506 20.8194C17.721 20.8357 16.7917 21.3722 16.1627 22.429C15.6377 23.3111 14.5055 23.6145 13.6097 23.1131C12.5367 22.5124 11.4636 22.5124 10.3905 23.1131C9.49472 23.6145 8.36248 23.3111 7.83744 22.429C7.20848 21.3722 6.2792 20.8357 5.04952 20.8194C4.02304 20.8058 3.19419 19.977 3.18061 18.9504C3.1644 17.7208 2.62785 16.7914 1.57107 16.1626C0.688862 15.6375 0.385502 14.5053 0.886982 13.6095C1.48769 12.5364 1.48769 11.4634 0.886982 10.3903C0.385502 9.49448 0.688862 8.36232 1.57107 7.83728C2.62785 7.20832 3.1644 6.27904 3.18061 5.04936C3.19419 4.02288 4.02304 3.194 5.04952 3.18043C6.2792 3.16408 7.20848 2.62753 7.83744 1.57076C8.36248 0.688667 9.49472 0.385307 10.3905 0.886787C11.4636 1.4875 12.5367 1.4875 13.6097 0.886787Z'
          fill={getFillterColor(rank)}
        />
      </svg>
      <span className='z-10'>{rank}</span>
    </div>
  )
}
