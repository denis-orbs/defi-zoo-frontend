import { VoteOptimizer } from '@/app/admin/VoteOptimizer'

export default function OptimizePage() {
  return (
    <div className='min-h-screen bg-neutral-900'>
      <div className='container mx-auto px-4 py-8'>
        {/* Page Header */}
        <div className='mb-8 mt-16 text-center'>
          <h1 className='mb-4 text-4xl font-bold text-neutral-50'>Vote Optimizer</h1>
          <p className='mx-auto max-w-2xl text-lg text-neutral-300'>
            Maximize your veNFT voting returns with data-driven optimization. Get personalized recommendations based on
            current market conditions, fees, and bribe rewards.
          </p>
        </div>

        {/* Educational Content */}
        <div className='mb-8 rounded-lg bg-neutral-800 p-6'>
          <h2 className='mb-4 text-xl font-semibold text-neutral-50'>How It Works</h2>
          <div className='grid gap-4 md:grid-cols-3'>
            <div className='rounded-lg bg-neutral-700 p-4'>
              <div className='mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-sm font-bold text-white'>
                1
              </div>
              <h3 className='mb-2 font-semibold text-neutral-50'>Connect Wallet</h3>
              <p className='text-sm text-neutral-400'>
                Connect your wallet to access your veNFT voting power and current allocations.
              </p>
            </div>
            <div className='rounded-lg bg-neutral-700 p-4'>
              <div className='mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-sm font-bold text-white'>
                2
              </div>
              <h3 className='mb-2 font-semibold text-neutral-50'>Set Parameters</h3>
              <p className='text-sm text-neutral-400'>
                Choose the maximum number of pools to optimize across (1-20 pools supported).
              </p>
            </div>
            <div className='rounded-lg bg-neutral-700 p-4'>
              <div className='mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary-500 text-sm font-bold text-white'>
                3
              </div>
              <h3 className='mb-2 font-semibold text-neutral-50'>Execute Votes</h3>
              <p className='text-sm text-neutral-400'>
                Review optimized allocations and execute with a single transaction to maximize your returns.
              </p>
            </div>
          </div>
        </div>

        {/* Vote Optimizer Component */}
        <VoteOptimizer />

        {/* Disclaimer */}
        <div className='mt-8 rounded-lg border border-yellow-500/20 bg-yellow-900/20 p-4'>
          <h3 className='mb-2 font-semibold text-yellow-400'>Important Disclaimer</h3>
          <p className='text-sm text-yellow-200'>
            The Vote Optimizer provides suggestions based on current market data and historical performance. Past
            performance does not guarantee future results. Always review recommendations carefully before executing
            votes. Consider your own risk tolerance and investment goals.
          </p>
        </div>

        {/* FAQ Section */}
        <div className='mt-8 rounded-lg bg-neutral-800 p-6'>
          <h2 className='mb-6 text-xl font-semibold text-neutral-50'>Frequently Asked Questions</h2>
          <div className='space-y-4'>
            <div>
              <h3 className='mb-2 font-semibold text-neutral-200'>What is vote optimization?</h3>
              <p className='text-sm text-neutral-400'>
                Vote optimization analyzes current pool metrics, including fees, bribes, and APRs, to recommend the most
                profitable allocation of your voting power across different liquidity pools.
              </p>
            </div>
            <div>
              <h3 className='mb-2 font-semibold text-neutral-200'>How often should I optimize my votes?</h3>
              <p className='text-sm text-neutral-400'>
                Market conditions change frequently. We recommend checking optimization suggestions at the beginning of
                each voting epoch to ensure you're maximizing your returns.
              </p>
            </div>
            <div>
              <h3 className='mb-2 font-semibold text-neutral-200'>What factors are considered in optimization?</h3>
              <p className='text-sm text-neutral-400'>
                The optimizer considers pool TVL, trading fees, bribe rewards, historical performance, and current
                voting weight distribution to calculate optimal allocations.
              </p>
            </div>
            <div>
              <h3 className='mb-2 font-semibold text-neutral-200'>Can I modify the suggestions before executing?</h3>
              <p className='text-sm text-neutral-400'>
                Currently, you can execute the full optimization or decline it entirely. For custom allocations, you can
                use the manual voting interface in the dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
