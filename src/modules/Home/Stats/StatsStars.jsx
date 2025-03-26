import { motion } from 'framer-motion'

import { useProject } from '@/context/ProjectProvider'

export function StatsStars({ className }) {
  const { currentColors } = useProject()

  const starPositions = [
    { cx: 293.652, cy: 200.978 },
    { cx: 364.508, cy: 219.82 },
    { cx: 148.721, cy: 271.112 },
    { cx: 101.98, cy: 204.081 },
    { cx: 120.619, cy: 105.229 },
    { cx: 256.621, cy: 30.4949 },
    { cx: 93.0254, cy: 0 },
    { cx: 472.344, cy: 28.1491 },
    { cx: 341.963, cy: 133.986 },
    { cx: 136.33, cy: 179.06 },
    { cx: 2.40625, cy: 64.1173 },
    { cx: 951.854, cy: 219.82 },
    { cx: 736.066, cy: 271.112 },
    { cx: 689.324, cy: 204.081 },
    { cx: 707.963, cy: 105.229 },
    { cx: 843.965, cy: 30.4949 },
    { cx: 680.369, cy: 0 },
    { cx: 1059.69, cy: 28.1491 },
    { cx: 929.309, cy: 133.986 },
    { cx: 723.674, cy: 179.06 },
    { cx: 589.75, cy: 64.1173 },
    { cx: 412.34, cy: 87.25 },
    { cx: 530.76, cy: 192.43 },
    { cx: 645.18, cy: 152.67 },
    { cx: 778.92, cy: 48.26 },
    { cx: 223.48, cy: 76.32 },
    { cx: 56.72, cy: 150.87 },
    { cx: 890.14, cy: 76.32 },
    { cx: 967.25, cy: 165.78 },
    { cx: 803.45, cy: 235.91 },
    { cx: 188.76, cy: 235.91 },
    { cx: 304.57, cy: 87.25 },
    { cx: 32.19, cy: 235.91 },
    { cx: 530.76, cy: 64.12 },
    { cx: 634.82, cy: 48.26 },
    { cx: 390.81, cy: 165.78 },
    { cx: 823.67, cy: 164.56 },
    { cx: 912.43, cy: 48.26 },
    { cx: 1020.35, cy: 126.43 },
    { cx: 432.56, cy: 235.91 },
    { cx: 267.34, cy: 153.45 },
  ]

  return (
    <svg
      className={className}
      width='1060'
      height='279'
      viewBox='0 0 1060 279'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
    >
      {/* Stars */}
      {starPositions.map((position, index) => (
        <motion.ellipse
          key={index}
          cx='1.20291'
          cy='1.17288'
          rx='1.20291'
          ry='1.17288'
          transform={`matrix(-1 0 0 1 ${position.cx} ${position.cy})`}
          fill={currentColors.primary[500]}
          fillOpacity={index % 3 === 0 ? '0.45' : '0.25'}
          initial={{ fillOpacity: 0 }}
          animate={{ fillOpacity: [0, index % 3 === 1 ? 1 : 0.25, 0] }}
          transition={{
            repeat: Infinity,
            duration: 1.7,
            delay: Math.random() * 2,
            repeatDelay: Math.random() * 1.3,
            ease: 'linear',
          }}
        />
      ))}

      <defs>
        <linearGradient
          id='paint0_linear_1163_17569'
          x1='654.859'
          y1='98.9343'
          x2='729.106'
          y2='24.6881'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor={currentColors.primary[300]} />
          <stop offset='1' stopColor={currentColors.primary[300]} stopOpacity='0' />
        </linearGradient>
        <linearGradient
          id='paint1_linear_1163_17569'
          x1='267.105'
          y1='221.916'
          x2='294.853'
          y2='194.169'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor={currentColors.primary[300]} />
          <stop offset='1' stopColor={currentColors.primary[300]} stopOpacity='0' />
        </linearGradient>
        <linearGradient
          id='paint2_linear_1163_17569'
          x1='384.559'
          y1='74.0384'
          x2='427.405'
          y2='31.1915'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor={currentColors.primary[300]} />
          <stop offset='1' stopColor={currentColors.primary[300]} stopOpacity='0' />
        </linearGradient>
        <linearGradient
          id='paint3_linear_1163_17569'
          x1='291.138'
          y1='277.651'
          x2='323.577'
          y2='244.381'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor={currentColors.primary[300]} stopOpacity='0.65' />
          <stop offset='1' stopColor={currentColors.primary[300]} stopOpacity='0' />
        </linearGradient>
      </defs>
    </svg>
  )
}
