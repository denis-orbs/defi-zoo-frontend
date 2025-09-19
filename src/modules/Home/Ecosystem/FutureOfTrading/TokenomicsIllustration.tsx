'use client'

import { NATIVE_CURRENCY } from '@/config/tokens'
import { useProject } from '@/context/ProjectProvider'

interface BoxTextProps {
  x: number
  y: number
  text: string
}

function BoxText({ x, y, text }: BoxTextProps) {
  return (
    <text x={x} y={y} fill='white' fontSize='14' fontFamily='sans-serif' textAnchor='middle' dominantBaseline='middle'>
      {text}
    </text>
  )
}

export function TokenomicsIllustration({
  colorCard,
  icons,
}: {
  colorCard?: string
  icons?: { holders?: string; lps?: string; traders?: string; protocols?: string }
}) {
  const { currentColors, currentProject } = useProject()
  const principalColorCard = colorCard || currentColors.neutral[950]
  return (
    <div className='relative'>
      <svg
        className='h-[317px] w-[75vw] md:h-[417px] md:w-[488px]'
        width='488'
        height='417'
        viewBox='0 0 488 417'
        fill='none'
        xmlns='http://www.w3.org/2000/svg'
      >
        {/* Dashed lines connecting components */}
        <path
          d='M246 87V114.56C246 123.397 238.837 130.56 230 130.56H76C67.1634 130.56 60 137.724 60 146.56V191'
          stroke={currentColors.neutral[800]}
          strokeDasharray='3 3'
        />
        <path
          d='M246 87V114.56C246 123.397 253.163 130.56 262 130.56H412C420.837 130.56 428 137.724 428 146.56V191'
          stroke={currentColors.neutral[800]}
          strokeDasharray='3 3'
        />
        <path d='M246 87L246 183' stroke={currentColors.neutral[800]} strokeDasharray='3 3' />
        <path d='M246 200L246 343' stroke={currentColors.neutral[900]} strokeDasharray='3 3' />
        <path d='M428 200L428 325' stroke={currentColors.neutral[900]} strokeDasharray='3 3' />
        <path d='M60 200V325' stroke={currentColors.neutral[900]} strokeDasharray='3 3' />
        <path d='M120 371L378 371' stroke={currentColors.neutral[900]} strokeDasharray='3 3' />

        <defs>
          <radialGradient id='cometGradient' cx='0.5' cy='0.5' r='0.5' fx='0.5' fy='0.5'>
            <stop offset='0%' stopColor={currentColors.primary[500]} stopOpacity='1' />
            <stop offset='100%' stopColor={currentColors.primary[900]} stopOpacity='0' />
          </radialGradient>

          {/* Enhanced glow effect with multiple filters */}
          <filter id='glow' x='-80%' y='-80%' width='260%' height='260%'>
            <feGaussianBlur stdDeviation='3' result='blur' />
            <feFlood floodColor={currentColors.primary[400]} floodOpacity='0.85' result='glowColor' />
            <feComposite in='glowColor' in2='blur' operator='in' result='softGlow' />
            <feComposite in='SourceGraphic' in2='softGlow' operator='over' />
          </filter>

          {/* Stronger glow effect for highlights - MODIFIED */}
          <filter id='strongGlow' x='-150%' y='-150%' width='400%' height='400%'>
            <feGaussianBlur stdDeviation='5' result='blur' />
            <feFlood floodColor={currentColors.primary[300]} floodOpacity='1' result='glowColor' />
            <feComposite in='glowColor' in2='blur' operator='in' result='softGlow' />
            <feComposite in='SourceGraphic' in2='softGlow' operator='over' />
          </filter>
        </defs>

        {/* SVG Animated Dots - Using SMIL Animation */}

        {/* veToken holders to LPs - COMMENTED OUT
        <circle cx='246' cy='119' r='3' fill={currentColors.primary[500]} opacity='0' filter="url(#glow)">
          <animate attributeName='cy' values='119;180' dur='4s' repeatCount='indefinite' begin='0s' />
          <animate
            attributeName='opacity'
            values='0;0;1;0.8;0'
            keyTimes='0;0.05;0.2;0.8;1'
            dur='4s'
            repeatCount='indefinite'
            begin='0s'
          />
        </circle>
        <circle cx='246' cy='119' r='3' fill={currentColors.primary[500]} opacity='0' filter="url(#glow)">
          <animate attributeName='cy' values='119;180' dur='4s' repeatCount='indefinite' begin='2s' />
          <animate
            attributeName='opacity'
            values='0;0;1;0.8;0'
            keyTimes='0;0.05;0.2;0.8;1'
            dur='4s'
            repeatCount='indefinite'
            begin='2s'
          />
        </circle>
        */}

        {/* LPs to Protocols */}
        <g filter='url(#glow)'>
          <circle cx='246' cy='371' r='2.5' fill={currentColors.primary[400]} opacity='0'>
            <animate attributeName='cx' values='246;428' dur='4s' repeatCount='indefinite' begin='0.5s' />
            <animate
              attributeName='opacity'
              values='0;0;1;0.9;0'
              keyTimes='0;0.05;0.2;0.8;1'
              dur='4s'
              repeatCount='indefinite'
              begin='0.5s'
            />
          </circle>
        </g>
        <g filter='url(#glow)'>
          <circle cx='246' cy='371' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate attributeName='cx' values='246;428' dur='4s' repeatCount='indefinite' begin='2.5s' />
            <animate
              attributeName='opacity'
              values='0;0;1;0.9;0'
              keyTimes='0;0.05;0.2;0.8;1'
              dur='4s'
              repeatCount='indefinite'
              begin='2.5s'
            />
          </circle>
        </g>

        {/* LPs to Traders */}
        <g filter='url(#glow)'>
          <circle cx='246' cy='371' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate attributeName='cx' values='246;60' dur='4s' repeatCount='indefinite' begin='1s' />
            <animate
              attributeName='opacity'
              values='0;0;1;0.9;0'
              keyTimes='0;0.05;0.2;0.8;1'
              dur='4s'
              repeatCount='indefinite'
              begin='1s'
            />
          </circle>
        </g>
        <g filter='url(#glow)'>
          <circle cx='246' cy='371' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate attributeName='cx' values='246;60' dur='4s' repeatCount='indefinite' begin='3s' />
            <animate
              attributeName='opacity'
              values='0;0;1;0.9;0'
              keyTimes='0;0.05;0.2;0.8;1'
              dur='4s'
              repeatCount='indefinite'
              begin='3s'
            />
          </circle>
        </g>

        {/* Traders to Fee */}
        <g filter='url(#strongGlow)'>
          <circle cx='60' cy='325' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate attributeName='cy' values='325;200' dur='4s' repeatCount='indefinite' begin='1.5s' />
            <animate
              attributeName='opacity'
              values='0;0;1;0.9;0'
              keyTimes='0;0.05;0.2;0.8;1'
              dur='4s'
              repeatCount='indefinite'
              begin='1.5s'
            />
          </circle>
        </g>
        <g filter='url(#strongGlow)'>
          <circle cx='60' cy='325' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate attributeName='cy' values='325;200' dur='4s' repeatCount='indefinite' begin='3.5s' />
            <animate
              attributeName='opacity'
              values='0;0;1;0.9;0'
              keyTimes='0;0.05;0.2;0.8;1'
              dur='4s'
              repeatCount='indefinite'
              begin='3.5s'
            />
          </circle>
        </g>

        {/* Protocols to Bribes */}
        <g filter='url(#strongGlow)'>
          <circle cx='428' cy='325' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate attributeName='cy' values='325;250' dur='4s' repeatCount='indefinite' begin='0.7s' />
            <animate
              attributeName='opacity'
              values='0;0;1;0.9;0'
              keyTimes='0;0.05;0.2;0.8;1'
              dur='4s'
              repeatCount='indefinite'
              begin='0.7s'
            />
          </circle>
        </g>
        <g filter='url(#strongGlow)'>
          <circle cx='428' cy='325' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate attributeName='cy' values='325;250' dur='4s' repeatCount='indefinite' begin='2.7s' />
            <animate
              attributeName='opacity'
              values='0;0;1;0.9;0'
              keyTimes='0;0.05;0.2;0.8;1'
              dur='4s'
              repeatCount='indefinite'
              begin='2.7s'
            />
          </circle>
        </g>

        {/* Token Emissions to LPs - flowing downward */}
        <g filter='url(#strongGlow)'>
          <circle cx='246' cy='200' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate attributeName='cy' values='200;347' dur='4s' repeatCount='indefinite' begin='1.2s' />
            <animate
              attributeName='opacity'
              values='0;0;1;0.9;0'
              keyTimes='0;0.05;0.2;0.8;1'
              dur='4s'
              repeatCount='indefinite'
              begin='1.2s'
            />
          </circle>
        </g>
        <g filter='url(#strongGlow)'>
          <circle cx='246' cy='200' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate attributeName='cy' values='200;347' dur='4s' repeatCount='indefinite' begin='3.2s' />
            <animate
              attributeName='opacity'
              values='0;0;1;0.9;0'
              keyTimes='0;0.05;0.2;0.8;1'
              dur='4s'
              repeatCount='indefinite'
              begin='3.2s'
            />
          </circle>
        </g>

        {/* Fees flowing upward to veNFT Holders - Follow exact SVG path */}
        <g filter='url(#strongGlow)'>
          <circle cx='60' cy='191' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate
              attributeName='cy'
              values='191;146.56;137.724;130.56;130.56;87'
              keyTimes='0;0.15;0.3;0.45;0.7;1'
              dur='5s'
              repeatCount='indefinite'
              begin='0.3s'
            />
            <animate
              attributeName='cx'
              values='60;60;67.1634;76;230;260'
              keyTimes='0;0.15;0.3;0.45;0.7;1'
              dur='5s'
              repeatCount='indefinite'
              begin='0.3s'
            />
            <animate
              attributeName='opacity'
              values='0;0;1;1;1;0'
              keyTimes='0;0.05;0.2;0.6;0.8;1'
              dur='5s'
              repeatCount='indefinite'
              begin='0.3s'
            />
          </circle>
        </g>
        <g filter='url(#strongGlow)'>
          <circle cx='60' cy='191' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate
              attributeName='cy'
              values='191;146.56;137.724;130.56;130.56;87'
              keyTimes='0;0.15;0.3;0.45;0.7;1'
              dur='5s'
              repeatCount='indefinite'
              begin='2.8s'
            />
            <animate
              attributeName='cx'
              values='60;60;67.1634;76;230;260'
              keyTimes='0;0.15;0.3;0.45;0.7;1'
              dur='5s'
              repeatCount='indefinite'
              begin='2.8s'
            />
            <animate
              attributeName='opacity'
              values='0;0;1;1;1;0'
              keyTimes='0;0.05;0.2;0.6;0.8;1'
              dur='5s'
              repeatCount='indefinite'
              begin='2.8s'
            />
          </circle>
        </g>

        {/* Protocol Incentives flowing upward to veNFT Holders - Follow exact SVG path */}
        <g filter='url(#strongGlow)'>
          <circle cx='428' cy='191' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate
              attributeName='cy'
              values='191;146.56;137.724;130.56;130.56;87'
              keyTimes='0;0.15;0.3;0.45;0.7;1'
              dur='5s'
              repeatCount='indefinite'
              begin='1.3s'
            />
            <animate
              attributeName='cx'
              values='428;428;420.837;412;262;246'
              keyTimes='0;0.15;0.3;0.45;0.7;1'
              dur='5s'
              repeatCount='indefinite'
              begin='1.3s'
            />
            <animate
              attributeName='opacity'
              values='0;0;1;1;1;0'
              keyTimes='0;0.05;0.2;0.6;0.8;1'
              dur='5s'
              repeatCount='indefinite'
              begin='1.3s'
            />
          </circle>
        </g>
        <g filter='url(#strongGlow)'>
          <circle cx='428' cy='191' r='3' fill={currentColors.primary[400]} opacity='0'>
            <animate
              attributeName='cy'
              values='191;146.56;137.724;130.56;130.56;87'
              keyTimes='0;0.15;0.3;0.45;0.7;1'
              dur='5s'
              repeatCount='indefinite'
              begin='3.8s'
            />
            <animate
              attributeName='cx'
              values='428;428;420.837;412;262;246'
              keyTimes='0;0.15;0.3;0.45;0.7;1'
              dur='5s'
              repeatCount='indefinite'
              begin='3.8s'
            />
            <animate
              attributeName='opacity'
              values='0;0;1;1;1;0'
              keyTimes='0;0.05;0.2;0.6;0.8;1'
              dur='5s'
              repeatCount='indefinite'
              begin='3.8s'
            />
          </circle>
        </g>

        {/* veToken Holders Box */}
        <g filter='url(#filter0_b_162_5344)'>
          <rect x='174' width='139' height='103.363' rx='8' fill={principalColorCard} />
          {/* Project Logo */}
          <image
            href={icons?.holders ? icons.holders : currentProject.veNft.logoURI}
            x='227.818'
            y='20'
            width='31.3632'
            height='31.3631'
          />
          {/* Project Name + Holders text */}
          <BoxText x={243.5} y={77.363} text={`${currentProject.veNft.symbol} Holders`} />
        </g>

        {/* Traders Box */}
        <g filter='url(#filter1_b_162_5344)'>
          <rect x='5' y='325' width='110' height='92' rx='8' fill={principalColorCard} />

          {icons?.traders ? (
            <image
              href={icons.traders}
              width='40'
              height='35'
              x={60}
              y={355}
              transform='translate(-20, -10.5)'
              preserveAspectRatio='xMidYMid meet'
            />
          ) : (
            <>
              <circle cx='60' cy='355' r='18' fill={currentColors.neutral[900]} />
              <path
                d='M63.8888 362V360.444C63.8888 359.619 63.561 358.828 62.9776 358.244C62.3941 357.661 61.6028 357.333 60.7777 357.333H54.5554C53.7303 357.333 52.939 357.661 52.3556 358.244C51.7721 358.828 51.4443 359.619 51.4443 360.444V362'
                stroke={currentColors.primary[600]}
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
              <path
                d='M57.6667 354.222C59.3849 354.222 60.7778 352.829 60.7778 351.111C60.7778 349.393 59.3849 348 57.6667 348C55.9484 348 54.5555 349.393 54.5555 351.111C54.5555 352.829 55.9484 354.222 57.6667 354.222Z'
                stroke={currentColors.primary[600]}
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
              <path
                d='M68.5556 362V360.444C68.5551 359.755 68.3257 359.085 67.9034 358.541C67.481 357.996 66.8897 357.607 66.2223 357.434'
                stroke={currentColors.primary[600]}
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
              <path
                d='M63.111 348.101C63.7802 348.272 64.3733 348.662 64.7969 349.207C65.2205 349.753 65.4504 350.424 65.4504 351.115C65.4504 351.806 65.2205 352.477 64.7969 353.023C64.3733 353.568 63.7802 353.958 63.111 354.129'
                stroke={currentColors.primary[600]}
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
            </>
          )}

          <BoxText x={60} y={399} text='Traders' />
        </g>

        {/* Fees Box */}
        <g filter='url(#filter2_b_162_5344)'>
          <rect y='191' width='120' height='64' rx='8' fill={principalColorCard} />
          <BoxText x={60} y={223} text='Fees' />
        </g>

        {/* Protocols Box */}
        <g filter='url(#filter3_b_162_5344)'>
          <rect x='368' y='191' width='120' height='64' rx='8' fill={principalColorCard} />
          <BoxText x={428} y={213} text='Voting' />
          <BoxText x={428} y={233} text='Incentives' />
        </g>

        {/* LPs Box */}
        <g filter='url(#filter4_b_162_5344)'>
          <rect x='189' y='347' width='110' height='48' rx='8' fill={principalColorCard} />
          {/* Chain Token Image */}
          {icons?.lps ? (
            <image href={icons.lps} x='210' y='357' width='30' height='30' />
          ) : (
            <image href={NATIVE_CURRENCY[currentProject.chain.id].logoURI} x='224.5' y='361' width='24' height='24' />
          )}

          <text
            x='259.988'
            y='374'
            fill='white'
            fontSize='14'
            fontFamily='sans-serif'
            textAnchor='start'
            dominantBaseline='middle'
          >
            LPs
          </text>
        </g>

        {/* Emissions Box */}
        <g filter='url(#filter6_b_162_5344)'>
          <rect x='184' y='183' width='120' height='64' rx='8' fill={principalColorCard} />
          <BoxText x={244} y={205} text={`$${currentProject.oToken.symbol}`} />
          <BoxText x={244} y={225} text='Emissions' />
        </g>

        {/* Protocol Bribes Box */}
        <g filter='url(#filter7_b_162_5344)'>
          <rect x='371' y='325' width='110' height='92' rx='8' fill={principalColorCard} />
          {icons?.protocols ? (
            <image
              href={icons.protocols}
              width='40'
              height='35'
              x={428}
              y={355}
              transform='translate(-20, -10.5)'
              preserveAspectRatio='xMidYMid meet'
            />
          ) : (
            <>
              <circle cx='428' cy='355' r='18' fill={currentColors.neutral[900]} />
              <path
                d='M428.365 347.703L433.592 350.69L428 353.925L422.408 350.69L427.632 347.705L427.635 347.703C427.746 347.639 427.872 347.605 428 347.605C428.128 347.605 428.254 347.639 428.365 347.703Z'
                fill={currentColors.primary[600]}
              />
              <path
                d='M427.062 355.549V361.969L421.802 358.963L421.801 358.962C421.691 358.898 421.599 358.806 421.535 358.696C421.471 358.586 421.438 358.46 421.438 358.332V352.295L427.062 355.549Z'
                fill={currentColors.primary[600]}
              />
              <path
                d='M428.938 361.969L434.198 358.963L434.199 358.962C434.309 358.898 434.401 358.806 434.465 358.696C434.528 358.586 434.562 358.46 434.562 358.333L434.563 352.295L428.938 355.549V361.969Z'
                fill={currentColors.primary[600]}
              />
              <path
                d='M426.7 346.078C427.095 345.85 427.544 345.73 428 345.73C428.456 345.73 428.905 345.85 429.3 346.078L429.302 346.079L435.135 349.413C435.455 349.597 435.731 349.847 435.945 350.144C435.999 350.199 436.046 350.261 436.087 350.331C436.121 350.39 436.148 350.452 436.168 350.515C436.345 350.872 436.437 351.266 436.438 351.665V358.333C436.437 358.79 436.316 359.239 436.088 359.634C435.859 360.03 435.531 360.358 435.135 360.586L435.132 360.589L429.302 363.92L429.3 363.921C429.03 364.076 428.736 364.182 428.431 364.233C428.302 364.3 428.155 364.337 428 364.337C427.845 364.337 427.698 364.3 427.569 364.233C427.264 364.182 426.97 364.076 426.7 363.921L426.698 363.92L420.868 360.589L420.865 360.586C420.469 360.358 420.141 360.03 419.912 359.634C419.684 359.239 419.563 358.791 419.562 358.334V351.666C419.563 351.266 419.655 350.872 419.832 350.514C419.852 350.452 419.879 350.39 419.914 350.331C419.954 350.262 420.001 350.2 420.054 350.145C420.269 349.847 420.545 349.597 420.865 349.413L420.868 349.411L426.7 346.078Z'
                stroke={currentColors.primary[600]}
                strokeWidth='1'
              />
            </>
          )}
          <BoxText x={428} y={399} text='Protocols' />
        </g>

        {/* Gradient Definitions */}
        <defs>
          <filter
            id='filter0_b_162_5344'
            x='172'
            y='-2'
            width='143'
            height='107.363'
            filterUnits='userSpaceOnUse'
            colorInterpolationFilters='sRGB'
          >
            <feFlood floodOpacity='0' result='BackgroundImageFix' />
            <feGaussianBlur in='BackgroundImageFix' stdDeviation='1' />
            <feComposite in2='SourceAlpha' operator='in' result='effect1_backgroundBlur_162_5344' />
            <feBlend mode='normal' in='SourceGraphic' in2='effect1_backgroundBlur_162_5344' result='shape' />
          </filter>
          <filter
            id='filter1_b_162_5344'
            x='3'
            y='323'
            width='114'
            height='96'
            filterUnits='userSpaceOnUse'
            colorInterpolationFilters='sRGB'
          >
            <feFlood floodOpacity='0' result='BackgroundImageFix' />
            <feGaussianBlur in='BackgroundImageFix' stdDeviation='1' />
            <feComposite in2='SourceAlpha' operator='in' result='effect1_backgroundBlur_162_5344' />
            <feBlend mode='normal' in='SourceGraphic' in2='effect1_backgroundBlur_162_5344' result='shape' />
          </filter>
          <filter
            id='filter2_b_162_5344'
            x='-2'
            y='189'
            width='124'
            height='68'
            filterUnits='userSpaceOnUse'
            colorInterpolationFilters='sRGB'
          >
            <feFlood floodOpacity='0' result='BackgroundImageFix' />
            <feGaussianBlur in='BackgroundImageFix' stdDeviation='1' />
            <feComposite in2='SourceAlpha' operator='in' result='effect1_backgroundBlur_162_5344' />
            <feBlend mode='normal' in='SourceGraphic' in2='effect1_backgroundBlur_162_5344' result='shape' />
          </filter>
          <filter
            id='filter3_b_162_5344'
            x='366'
            y='189'
            width='124'
            height='68'
            filterUnits='userSpaceOnUse'
            colorInterpolationFilters='sRGB'
          >
            <feFlood floodOpacity='0' result='BackgroundImageFix' />
            <feGaussianBlur in='BackgroundImageFix' stdDeviation='1' />
            <feComposite in2='SourceAlpha' operator='in' result='effect1_backgroundBlur_162_5344' />
            <feBlend mode='normal' in='SourceGraphic' in2='effect1_backgroundBlur_162_5344' result='shape' />
          </filter>
          <filter
            id='filter4_b_162_5344'
            x='187'
            y='345'
            width='114'
            height='52'
            filterUnits='userSpaceOnUse'
            colorInterpolationFilters='sRGB'
          >
            <feFlood floodOpacity='0' result='BackgroundImageFix' />
            <feGaussianBlur in='BackgroundImageFix' stdDeviation='1' />
            <feComposite in2='SourceAlpha' operator='in' result='effect1_backgroundBlur_162_5344' />
            <feBlend mode='normal' in='SourceGraphic' in2='effect1_backgroundBlur_162_5344' result='shape' />
          </filter>
          <filter
            id='filter6_b_162_5344'
            x='182'
            y='181'
            width='124'
            height='68'
            filterUnits='userSpaceOnUse'
            colorInterpolationFilters='sRGB'
          >
            <feFlood floodOpacity='0' result='BackgroundImageFix' />
            <feGaussianBlur in='BackgroundImageFix' stdDeviation='1' />
            <feComposite in2='SourceAlpha' operator='in' result='effect1_backgroundBlur_162_5344' />
            <feBlend mode='normal' in='SourceGraphic' in2='effect1_backgroundBlur_162_5344' result='shape' />
          </filter>
          <filter
            id='filter7_b_162_5344'
            x='371'
            y='323'
            width='114'
            height='96'
            filterUnits='userSpaceOnUse'
            colorInterpolationFilters='sRGB'
          >
            <feFlood floodOpacity='0' result='BackgroundImageFix' />
            <feGaussianBlur in='BackgroundImageFix' stdDeviation='1' />
            <feComposite in2='SourceAlpha' operator='in' result='effect1_backgroundBlur_162_5344' />
            <feBlend mode='normal' in='SourceGraphic' in2='effect1_backgroundBlur_162_5344' result='shape' />
          </filter>
        </defs>
      </svg>
    </div>
  )
}
