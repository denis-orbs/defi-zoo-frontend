import Link from 'next/link'

export default function NotFound() {
  return (
    <div>
      <section>
        <div className='layout flex flex-col items-center justify-center text-center'>
          <h1 className='text-4xl md:text-6xl'>Page Not Found</h1>
          <Link href='/'>Return Home</Link>
        </div>
      </section>
    </div>
  )
}
