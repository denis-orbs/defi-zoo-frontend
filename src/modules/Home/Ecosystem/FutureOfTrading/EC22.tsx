import { useProject } from '@/context/ProjectProvider'

type IconType = 'check' | 'dollar' | 'present'

interface EC22Props {
  icon?: IconType
}

function EC22({ icon = 'check' }: EC22Props) {
  const { currentColors } = useProject()

  const renderIcon = () => {
    switch (icon) {
      case 'dollar':
        return (
          <path
            fillRule='evenodd'
            clipRule='evenodd'
            d='M71.0409 57.6667C71.0409 57.0914 70.5745 56.625 69.9992 56.625C69.4239 56.625 68.9576 57.0914 68.9576 57.6667V59.6553H68.1053C67.1258 59.6553 66.1864 60.0444 65.4938 60.737C64.8012 61.4296 64.4121 62.369 64.4121 63.3485C64.4121 64.328 64.8012 65.2673 65.4938 65.9599C66.1864 66.6526 67.1258 67.0417 68.1053 67.0417H68.9576V70.2614H65.4538C64.8785 70.2614 64.4121 70.7277 64.4121 71.303C64.4121 71.8783 64.8785 72.3447 65.4538 72.3447H68.9576V74.3333C68.9576 74.9086 69.4239 75.375 69.9992 75.375C70.5745 75.375 71.0409 74.9086 71.0409 74.3333V72.3447H71.8932C72.8727 72.3447 73.812 71.9556 74.5046 71.263C75.1973 70.5704 75.5864 69.631 75.5864 68.6515C75.5864 67.672 75.1973 66.7326 74.5046 66.04C73.812 65.3474 72.8727 64.9583 71.8932 64.9583H71.0409V61.7386H73.7871C74.3624 61.7386 74.8288 61.2723 74.8288 60.697C74.8288 60.1217 74.3624 59.6553 73.7871 59.6553H71.0409V57.6667ZM68.9576 61.7386H68.1053C67.6783 61.7386 67.2689 61.9082 66.967 62.2101C66.6651 62.512 66.4954 62.9215 66.4954 63.3485C66.4954 63.7754 66.6651 64.1849 66.967 64.4868C67.2689 64.7887 67.6783 64.9583 68.1053 64.9583H68.9576V61.7386ZM71.0409 67.0417V70.2614H71.8932C72.3201 70.2614 72.7296 70.0917 73.0315 69.7898C73.3334 69.4879 73.503 69.0785 73.503 68.6515C73.503 68.2245 73.3334 67.8151 73.0315 67.5132C72.7296 67.2113 72.3201 67.0417 71.8932 67.0417H71.0409Z'
            fill={currentColors.primary[200]}
          />
        )
      case 'present':
        return (
          <g>
            <path
              d='M76.6673 66V74.3333H63.334V66'
              stroke={currentColors.primary[200]}
              strokeWidth='1.5'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            <path
              d='M78.3327 61.834H61.666V66.0007H78.3327V61.834Z'
              stroke={currentColors.primary[200]}
              strokeWidth='1.5'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            <path
              d='M70 74.334V61.834'
              stroke={currentColors.primary[200]}
              strokeWidth='1.5'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            <path
              d='M69.9993 61.8327H66.2493C65.6968 61.8327 65.1669 61.6132 64.7762 61.2225C64.3855 60.8318 64.166 60.3019 64.166 59.7493C64.166 59.1968 64.3855 58.6669 64.7762 58.2762C65.1669 57.8855 65.6968 57.666 66.2493 57.666C69.166 57.666 69.9993 61.8327 69.9993 61.8327Z'
              stroke={currentColors.primary[200]}
              strokeWidth='1.5'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            <path
              d='M70 61.8327H73.75C74.3025 61.8327 74.8324 61.6132 75.2231 61.2225C75.6138 60.8318 75.8333 60.3019 75.8333 59.7493C75.8333 59.1968 75.6138 58.6669 75.2231 58.2762C74.8324 57.8855 74.3025 57.666 73.75 57.666C70.8333 57.666 70 61.8327 70 61.8327Z'
              stroke={currentColors.primary[200]}
              strokeWidth='1.5'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
          </g>
        )
      default: // check
        return (
          <path
            d='M77.3327 61.5L67.2493 71.5833L62.666 67'
            stroke={currentColors.primary[200]}
            strokeWidth='2.55'
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        )
    }
  }

  return (
    <svg
      width='139'
      height='140'
      viewBox='0 0 139 140'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className='w-[90px] xl:w-[139px]'
    >
      <g filter='url(#filter0_d_10946_31285)'>
        <rect x='31' y='27.7539' width='77' height='77' rx='15.2197' fill='url(#paint0_linear_10946_31285)' />
        <rect
          x='31.25'
          y='28.0039'
          width='76.5'
          height='76.5'
          rx='14.9697'
          stroke='url(#paint1_linear_10946_31285)'
          strokeOpacity='0.45'
          strokeWidth='0.5'
        />
      </g>
      <rect
        x='36.877'
        y='33.6299'
        width='65.3241'
        height='65.3241'
        rx='9.6645'
        fill='url(#paint2_linear_10946_31285)'
      />
      <g style={{ mixBlendMode: 'overlay' as const }}>
        <path
          fillRule='evenodd'
          clipRule='evenodd'
          d='M53.7372 81.6306L50.7714 84.5964C49.8658 83.6719 49.0281 82.6806 48.2663 81.6306H53.7372ZM54.1226 81.2452L54.1177 81.2501H47.9954C45.0266 77.0008 43.2851 71.8306 43.2851 66.2536L43.2851 66.2154H54.1226V81.2452ZM54.1226 81.7833L51.0396 84.8663C51.9974 85.8163 53.0281 86.6929 54.1226 87.4869V81.7833ZM50.5023 84.8655L36.1489 99.2189L36.4179 99.4879L50.7705 85.1353C51.8074 86.1639 52.9285 87.1076 54.1226 87.9552L54.1226 103.533H54.5031L54.5031 88.2204C58.7725 91.1407 63.9366 92.8488 69.4997 92.8488L69.5379 92.8487V103.533H69.9184V92.8455C75.521 92.7591 80.7032 90.9402 84.9531 87.9009V103.533H85.3336V87.6237C86.459 86.7884 87.5162 85.8664 88.4951 84.8675L102.658 99.0301L102.927 98.7611L88.7596 84.5938C89.6422 83.6672 90.4587 82.6769 91.2014 81.6306H106.779V81.2501H91.4666C94.3868 76.9807 96.0948 71.8167 96.0948 66.2536L96.0948 66.2154H106.779V65.8349H96.0916C96.0051 60.2323 94.1862 55.05 91.1469 50.8002L106.779 50.8002V50.4197L90.8697 50.4197C90.1097 49.3956 89.2778 48.428 88.3814 47.5244L102.658 33.2481L102.389 32.9791L88.1115 47.2562C87.2417 46.4039 86.3135 45.6108 85.3336 44.8836L85.3336 28.9746L84.9531 28.9746L84.9531 44.6064C80.7032 41.5671 75.521 39.7482 69.9184 39.6617V28.9746L69.5379 28.9746V39.6585L69.4997 39.6585C63.9366 39.6585 58.7725 41.3665 54.5031 44.2869L54.5031 28.9746L54.1226 28.9746L54.1226 44.552C53.0764 45.2947 52.0861 46.1111 51.1595 46.9938L36.687 32.5212L36.4179 32.7903L50.8859 47.2582C49.8869 48.2372 48.9649 49.2943 48.1297 50.4197L32.2207 50.4197L32.2207 50.8002L47.8525 50.8002C44.8132 55.05 42.9943 60.2323 42.9078 65.8349H32.2207L32.2207 66.2154H42.9046L42.9046 66.2536C42.9046 71.8167 44.6126 76.9807 47.5328 81.2501H32.2207L32.2207 81.6306H47.798C48.6138 82.7798 49.5186 83.8615 50.5023 84.8655Z'
          fill={currentColors.primary[200]}
          fillOpacity='0.4'
        />
      </g>
      <rect x='50' y='44' width='40' height='4' rx='2' fill={currentColors.primary[600]} />
      <path
        d='M50 54.4C50 52.5222 51.5222 51 53.4 51H86.6C88.4778 51 90 52.5222 90 54.4V84.3227C90 86.6318 87.7474 88.2693 85.5509 87.5568L71.0491 82.8525C70.3672 82.6313 69.6328 82.6313 68.9509 82.8525L54.4491 87.5568C52.2526 88.2693 50 86.6318 50 84.3227V54.4Z'
        fill={currentColors.primary[800]}
        fillOpacity='0.45'
      />
      {renderIcon()}
      <defs>
        <filter
          id='filter0_d_10946_31285'
          x='0.0813103'
          y='0.640139'
          width='138.837'
          height='138.837'
          filterUnits='userSpaceOnUse'
          colorInterpolationFilters='sRGB'
        >
          <feFlood floodOpacity='0' result='BackgroundImageFix' />
          <feColorMatrix
            in='SourceAlpha'
            type='matrix'
            values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
            result='hardAlpha'
          />
          <feOffset dy='3.80492' />
          <feGaussianBlur stdDeviation='15.4593' />
          <feComposite in2='hardAlpha' operator='out' />
          <feColorMatrix type='matrix' values='0 0 0 0 0.036 0 0 0 0 0.0413333 0 0 0 0 0.064 0 0 0 1 0' />
          <feBlend mode='normal' in2='BackgroundImageFix' result='effect1_dropShadow_10946_31285' />
          <feBlend mode='normal' in='SourceGraphic' in2='effect1_dropShadow_10946_31285' result='shape' />
        </filter>
        <linearGradient
          id='paint0_linear_10946_31285'
          x1='97.9267'
          y1='27.7539'
          x2='53.3598'
          y2='66.2921'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor={currentColors.neutral[200]} stopOpacity='0.8' />
          <stop offset='0.331593' stopColor={currentColors.primary[600]} stopOpacity='0.9' />
          <stop offset='1' stopColor={currentColors.neutral[900]} />
        </linearGradient>
        <linearGradient
          id='paint1_linear_10946_31285'
          x1='98.7661'
          y1='31.3025'
          x2='44.6982'
          y2='84.4546'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor={currentColors.neutral[100]} stopOpacity='0.6' />
          <stop offset='0.295134' stopColor={currentColors.primary[300]} stopOpacity='0.7' />
          <stop offset='0.57639' stopColor={currentColors.primary[600]} stopOpacity='0.8' />
          <stop offset='1' stopColor={currentColors.neutral[900]} />
        </linearGradient>
        <linearGradient
          id='paint2_linear_10946_31285'
          x1='98.8396'
          y1='37.3221'
          x2='57.9395'
          y2='76.2431'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor={currentColors.neutral[800]} stopOpacity='0.8' />
          <stop offset='0.369864' stopColor={currentColors.neutral[900]} stopOpacity='0.9' />
          <stop offset='1' stopColor={currentColors.neutral[950]} />
        </linearGradient>
      </defs>
    </svg>
  )
}

export default EC22
