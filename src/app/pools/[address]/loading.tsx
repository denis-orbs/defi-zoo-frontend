import Spinner from '@/components/spinner'

export default function Loading() {
  return (
    <div className='flex h-full min-h-[500px] w-full items-center justify-center'>
      <Spinner className='h-10 w-10 ' />
    </div>
  )
}
