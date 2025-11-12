'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { unichain } from 'viem/chains'
import { useChainId, useSwitchChain } from 'wagmi'

import AnimatedBorderBox from '@/components/animatedBorderBox'
import { TextIconButton } from '@/components/buttons/IconButton'
// import { Notification } from './Notification'
import { LanguageMobileSelect, LanguageSelect } from '@/components/language/LanguageSelect'
import Modal, { ModalFooter } from '@/components/modal'
import { isDefiZoo, projectContent, SUPPORTED_CHAINS } from '@/config'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { AuthToken } from '@/constant'
import { SizeTypes } from '@/constant/type'
import { useProject } from '@/context/ProjectProvider'
import { useUserPoints } from '@/hooks/usePoints'
import { useSignWallet } from '@/hooks/useSignWallet'
import useWallet from '@/hooks/useWallet'
import { cn, formatAmount, goToDoc, isSmallScreen } from '@/lib/utils'
import TxnModal from '@/modules/TxnModal'
import { useProtocolToken } from '@/state/assets'
// import { useLocaleSettings } from '@/stateV1/settings/hooks'
import { ArrowRightIcon, ChevronDownIcon, HamburgerIcon } from '@/svgs'

// import { StatsDisplay } from './StatsDisplay'
import ConnectButton from '../buttons/ConnectButton'
import CircleImage from '../image/CircleImage'
import Skeleton from '../skeleton'
import Tabs from '../tabs'
import { Paragraph, TextHeading, TextSubHeading } from '../typography'

const chains = SUPPORTED_CHAINS.map(chain => ({
  img: projectContent[chain.id].branding.tokenLogo,
  chainId: chain.id,
  label: chain.name,
}))

function ChainSelect({ t }) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)
  const chainId = useChainId()
  const { switchChain } = useSwitchChain()

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [wrapperRef])

  const getElement = useCallback(
    (item, idx) => (
      <div
        className={cn(
          'inline-flex w-full cursor-pointer flex-col items-start justify-center gap-1',
          'rounded-md p-3 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:text-neutral-50',
        )}
        key={`dropdown-${idx}`}
        onClick={async () => {
          if (item.chainId) {
            try {
              await switchChain({ chainId: item.chainId })
            } catch (error) {
              console.error('Failed to switch chain:', error)
            }
          }
          setOpen(false)
        }}
      >
        <div className='flex w-full items-center gap-2'>
          <CircleImage src={item.img} alt='' className='h-5 w-5' />
          <TextHeading className='text-nowrap'>{t(item.label)}</TextHeading>
        </div>
      </div>
    ),
    [t, switchChain],
  )

  return (
    <div className={cn('relative hidden lg:block')} ref={wrapperRef}>
      <div
        className='flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-700 py-3 pl-3 pr-4 lg:pl-1.5 lg:pr-2.5 xl:pl-3 xl:pr-4'
        onClick={() => setOpen(!open)}
      >
        <CircleImage src={projectContent[chainId].branding.tokenLogo} alt='' className='h-5 w-5' />
        <ChevronDownIcon
          className={cn('transfrom h-5 w-5 transition-all duration-150 ease-out', open ? 'rotate-180' : 'rotate-0')}
        />
      </div>
      <div
        className={cn(
          'visible absolute right-0 z-10 mt-2 flex-col items-start justify-start gap-1',
          'rounded-xl border border-neutral-600 bg-neutral-800 p-2 opacity-100 shadow',
          'transition-all duration-150 ease-out',
          !open && 'invisible opacity-0',
        )}
      >
        {chains.map((item, idx) => {
          const element = getElement(item, idx)
          if (item.url) {
            return (
              <Link href={item.url} target='_blank' key={`chain-${idx}`}>
                {element}
              </Link>
            )
          }
          return element
        })}
      </div>
    </div>
  )
}

function ChainMobileSelect({ t }) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)
  const chainId = useChainId()
  const { switchChain } = useSwitchChain()

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [wrapperRef])

  return (
    <div className={cn('relative block w-full lg:hidden')} ref={wrapperRef}>
      <div
        className='flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-neutral-700 bg-neutral-700 py-3 pl-3 pr-4'
        onClick={() => setOpen(!open)}
      >
        <div className='flex items-center gap-2'>
          <CircleImage src={projectContent[chainId].branding.tokenLogo} alt='' className='h-5 w-5' />
          <TextHeading>{projectContent[chainId].branding.name}</TextHeading>
        </div>
        <ChevronDownIcon
          className={cn('transfrom h-5 w-5 transition-all duration-150 ease-out', open ? 'rotate-180' : 'rotate-0')}
        />
      </div>
      <div
        className={cn(
          'visible absolute z-10 mt-2 w-full flex-col items-start justify-start gap-1',
          'rounded-xl border border-neutral-600 bg-neutral-800 p-2 opacity-100 shadow',
          'transition-all duration-150 ease-out',
          !open && 'invisible opacity-0',
        )}
      >
        {chains.map((item, idx) => (
          <div
            className={cn(
              'inline-flex w-full cursor-pointer flex-col items-start justify-center gap-1',
              'rounded-md p-3 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:text-neutral-50',
            )}
            key={`dropdown-${idx}`}
            onClick={async () => {
              if (item.chainId) {
                try {
                  await switchChain({ chainId: item.chainId })
                } catch (error) {
                  console.error('Failed to switch chain:', error)
                }
              }
              setOpen(false)
            }}
          >
            <div className='flex items-center gap-2'>
              <CircleImage src={item.img} alt='' className='h-4 w-4' />
              <TextHeading className='text-nowrap'>{t(item.label)}</TextHeading>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [selected, setSelected] = useState(null)
  const [openMenu, setOpenMenu] = useState(null)
  const [isOpen, setIsOpen] = useState(false)
  const { currentProject } = useProject()

  const router = useRouter()
  const { push } = router
  const pathname = usePathname()
  const { account } = useWallet()
  const { data: protocolToken } = useProtocolToken()
  const { data: userPoints } = useUserPoints(account || '')

  const { t } = useTranslation()
  const { signWallet } = useSignWallet()

  useEffect(() => {
    if (account) {
      localStorage.removeItem(AuthToken)
    }
  }, [account, signWallet])

  const menus = useMemo(() => {
    const chainId = currentProject.chain.id
    return [
      {
        label: currentProject.navbar?.swap || t('Swap'),
        active: pathname.includes('/swap'),
        onClickHandler: () => push('/swap'),
      },
      isFeatureEnabled(chainId, FeatureFlag.SingleDeposit)
        ? {
            label: t('Single Deposits'),
            active: pathname.includes('/single-deposits'),
            onClickHandler: () => {
              push('/single-deposits')
            },
            // isHighlight: true,
          }
        : null,
      isFeatureEnabled(chainId, FeatureFlag.IsPerpsFugazzi)
        ? {
            label: t('Perps'),
            onClickHandler: () => {
              window.open(currentProject.perpsUrl, '_blank')
            },
            isHighlight: true,
          }
        : null,
      isFeatureEnabled(chainId, FeatureFlag.Pools)
        ? {
            label: currentProject.navbar?.pools || t('Pools'),
            active: pathname.includes('/pools'),
            onClickHandler: () => {
              push('/pools')
            },
            onMouseEnter: () => router.prefetch('/pools'),
            isHighlight: !isFeatureEnabled(chainId, FeatureFlag.IsPerpsFugazzi),
          }
        : null,
      isFeatureEnabled(chainId, FeatureFlag.Roar2EarnMainNav)
        ? {
            label: t('Roar2Earn'),
            active: false,
            onClickHandler: () => {
              window.open('https://roar2earn.defizoo.fi/', '_blank')
            },
            isHighlight: chainId !== unichain.id,
          }
        : null,
      isFeatureEnabled(chainId, FeatureFlag.Dashboard)
        ? {
            label: t('Dashboard'),
            active: pathname.includes('/dashboard'),
            onClickHandler: () => push('/dashboard'),
            sub: isFeatureEnabled(chainId, FeatureFlag.ProtocolTokenIsLive)
              ? [
                  {
                    heading: t('My Assets'),
                    subheading: t('View your assets'),
                    onClickHandler: () => push('/dashboard'),
                  },
                  {
                    heading: t('Lock'),
                    subheading: t('Lock your tokens'),
                    onClickHandler: () => push('/dashboard/lock'),
                  },
                  {
                    heading: t('Delegate'),
                    subheading: t('Delegate your tokens'),
                    onClickHandler: () => push('/dashboard/delegation'),
                  },
                  {
                    heading: t('Vote'),
                    subheading: t('Participate in governance'),
                    onClickHandler: () => push('/dashboard/vote'),
                  },
                  {
                    heading: t('Rewards'),
                    subheading: t('View your rewards'),
                    onClickHandler: () => push('/dashboard/rewards'),
                  },
                  {
                    heading: t('Options'),
                    subheading: t('Manage your options'),
                    onClickHandler: () => push('/dashboard/options'),
                  },
                ]
              : null,
          }
        : null,
      isFeatureEnabled(chainId, FeatureFlag.Points)
        ? {
            label: t('Points'),
            active: pathname.includes('/points'),
            onClickHandler: () => push('/points'),
            onMouseEnter: () => router.prefetch('/points'),
          }
        : null,
      isFeatureEnabled(chainId, FeatureFlag.Optimize)
        ? {
            label: t('Optimize'),
            active: pathname.includes('/optimize'),
            onClickHandler: () => {
              push('/optimize')
            },
            onMouseEnter: () => router.prefetch('/optimize'),
            isHighlight: chainId !== unichain.id,
          }
        : null,
      isFeatureEnabled(chainId, FeatureFlag.Blog) && currentProject.socials.medium !== ''
        ? {
            label: t('Blog'),
            active: pathname.includes('/blog'),
            onClickHandler: () => window.open(currentProject.socials.medium, '_blank'),
          }
        : null,
      {
        label: t('More'),
        active:
          pathname.includes('/analytics') ||
          pathname.includes('/protocols') ||
          pathname.includes('/bridge') ||
          pathname.includes('/ido') ||
          pathname.includes('/airdrop'),
        sub: [
          chainId === unichain.id && isFeatureEnabled(chainId, FeatureFlag.PreMining)
            ? {
                heading: t('Pre-Mining'),
                subheading: t('Stake LP tokens and earn rewards'),
                onClickHandler: () => push('/mining'),
              }
            : null,

          isFeatureEnabled(chainId, FeatureFlag.Airdrop)
            ? {
                heading: t('Airdrop'),
                subheading: t('Claim your veCATX airdrop'),
                onClickHandler: () => push('/airdrop'),
              }
            : null,
          isFeatureEnabled(chainId, FeatureFlag.Analytics)
            ? {
                heading: t('Analytics'),
                subheading: t('See platform data'),
                onClickHandler: () => push('/analytics'),
              }
            : null,
          {
            heading: t('Bridge'),
            subheading: `${t('Bridge to')} ${currentProject.chain.name}`,
            onClickHandler: () => {
              if (currentProject.externalBridge) {
                window.open(currentProject.externalBridge, '_blank')
              } else {
                push('/bridge')
              }
            },
          },
          isFeatureEnabled(chainId, FeatureFlag.Dashboard)
            ? {
                heading: t('Incentives'),
                subheading: t('Add Bribes & Gauges to {{project}}', { project: currentProject.title }),
                onClickHandler: () => push('/protocols'),
              }
            : null,
          {
            heading: t('Docs'),
            subheading: `${t('Learn more about ')} ${currentProject.title}`,
            onClickHandler: () => {
              goToDoc(currentProject.socials.docs)
            },
          },
          isFeatureEnabled(chainId, FeatureFlag.Roar2EarnSubMenu)
            ? {
                heading: t('Roar2Earn'),
                subheading: t('Create content, roar loud, earn rewards'),
                onClickHandler: () => {
                  window.open('https://roar2earn.defizoo.fi/', '_blank')
                },
              }
            : null,
          isFeatureEnabled(chainId, FeatureFlag.BlogSubMenu)
            ? {
                heading: t('Blog'),
                subheading: t('Read the latest news and updates'),
                onClickHandler: () => {
                  window.open(currentProject.socials.medium, '_blank')
                },
              }
            : null,
        ].filter(Boolean),
      },
    ].filter(Boolean)
  }, [t, pathname, currentProject, push, router])

  const submenus = useMemo(() => {
    const subs = []
    if (isFeatureEnabled(currentProject.chain.id, FeatureFlag.ProtocolTokenIsLive)) {
      subs.push(
        {
          label: 'My Assets',
          active: pathname === '/dashboard',
          onClickHandler: () => {
            push('/dashboard')
          },
        },
        {
          label: 'Lock',
          active: pathname === '/dashboard/lock',
          onClickHandler: () => {
            push('/dashboard/lock')
          },
        },
        {
          label: 'Delegate',
          active: pathname === '/dashboard/delegation',
          onClickHandler: () => {
            push('/dashboard/delegation')
          },
        },
        {
          label: 'Vote',
          active: pathname === '/dashboard/vote',
          onClickHandler: () => {
            push('/dashboard/vote')
          },
        },
        {
          label: 'Rewards',
          active: pathname === '/dashboard/rewards',
          onClickHandler: () => {
            push('/dashboard/rewards')
          },
        },
        {
          label: 'Options',
          active: pathname === '/dashboard/options',
          onClickHandler: () => {
            push('/dashboard/options')
          },
        },
      )
    } else {
      subs.push(
        {
          label: 'Overview',
          active: pathname === '/dashboard',
          onClickHandler: () => {
            push('/dashboard')
          },
        },
        {
          label: 'Lock (soon)',
          active: pathname === '/dashboard/lock',
          disabled: true,
          itemClassName: '!bg-transparent !text-neutral-400 focus:border-none',
        },
      )
    }
    return subs
  }, [pathname, push, currentProject.chain.id])

  const onLogoClick = () => {
    push('/')
    setIsOpen(false)
  }

  useEffect(() => {
    // Prefetch the dashboard page
    router.prefetch('/')
    router.prefetch('/swap')
    router.prefetch('/pools')
    router.prefetch('/dashboard')
    router.prefetch('/analytics')
    router.prefetch('/protocols')
  }, [router])

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10) // cambia al bajar 10px
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div>
      <header className='fixed top-0 z-50 inline-flex w-full flex-col items-start justify-start'>
        {/*
        <NotifyBanner
          text='Catex Pre-Mining is Complete -'
          linkText='Claim and convert now!'
          href='/mining'
          storageKey='hide-catex-premining-banner'
          showOnChains={[unichain.id]}
        />
        */}
        <div
          className={cn(
            'flex items-center justify-between self-stretch bg-opacity-20 p-4 transition-colors duration-300 lg:px-10 lg:pb-5',
            scrolled && 'backdrop-blur-2xl',
          )}
        >
          <div className='relative inline-flex items-center gap-6 xl:gap-12 2xl:gap-24'>
            <Image
              width={106}
              height={60}
              className='h-auto w-[106px] cursor-pointer object-contain'
              src={currentProject.branding.logoUri}
              priority
              alt={`${currentProject.title} logo`}
              onClick={() => onLogoClick()}
            />
            <div className='relative hidden items-center justify-center gap-1 lg:inline-flex'>
              {menus.map((item, idx) => (
                <div key={`tab-${idx}`}>
                  <div
                    className='flex items-center justify-center py-1'
                    onMouseEnter={() => {
                      setOpenMenu(item.label)
                      if (item.onMouseEnter) {
                        item.onMouseEnter()
                      }
                    }}
                    onMouseLeave={() => {
                      setOpenMenu(null)
                    }}
                  >
                    <AnimatedBorderBox highlighted={item.isHighlight}>
                      <span
                        className={cn(
                          'flex h-11 cursor-pointer items-center justify-center',
                          'rounded-lg px-4 py-2.5 font-medium text-neutral-200 lg:px-2 xl:px-4',
                          'outline outline-2 outline-offset-4 outline-transparent',
                          'transition-all duration-150 ease-out',
                          'hover:bg-neutral-800',
                          item.active && 'bg-neutral-800',
                          item.disabled && 'disabled:cursor-not-allowed disabled:outline-transparent',
                          openMenu === item.label && 'bg-neutral-800',
                        )}
                        onClick={() => item.onClickHandler && item.onClickHandler()}
                      >
                        {item.label}
                      </span>
                    </AnimatedBorderBox>
                  </div>
                  {item.sub && (
                    <div
                      className='relative'
                      onMouseEnter={() => {
                        setOpenMenu(item.label)
                      }}
                      onMouseLeave={() => {
                        setOpenMenu(null)
                      }}
                    >
                      <div
                        className={cn(
                          'visible absolute w-[344px] flex-col items-start justify-start gap-1',
                          'rounded-xl border border-neutral-600 bg-neutral-800 p-3 opacity-100 shadow',
                          'transition-all duration-150 ease-out',
                          openMenu !== item.label && 'invisible opacity-0',
                        )}
                      >
                        {item.sub.map((subitem, subidx) => (
                          <div
                            className={cn(
                              'inline-flex h-[68px] w-full cursor-pointer flex-col items-start justify-center gap-1',
                              'rounded-lg p-3 transition-all duration-150 ease-out hover:bg-neutral-700',
                            )}
                            key={`sub-${subidx}`}
                            onClick={() => {
                              if (subitem.onClickHandler) {
                                subitem.onClickHandler()
                                setOpenMenu(false)
                              }
                            }}
                          >
                            <TextHeading>{subitem.heading}</TextHeading>
                            <TextSubHeading className='text-neutral-400'>{subitem.subheading}</TextSubHeading>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className='inline-flex items-center gap-1.5 lg:gap-2'>
            {/* <StatsDisplay here if gets aproval /> */}

            {isFeatureEnabled(currentProject.chain.id, FeatureFlag.ProtocolTokenIsLive) && (
              <div className='container-round flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-700 px-2 py-1.5 lg:gap-2 lg:p-2 lg:py-2.5 xl:px-3'>
                <CircleImage
                  src={currentProject.branding.tokenLogo}
                  alt={`${currentProject.title} token logo`}
                  className='h-3.5 w-3.5 lg:h-4 lg:w-4 xl:h-5 xl:w-5'
                />
                {protocolToken?.price > 0 ? (
                  <Paragraph className='text-[10px] font-medium lg:text-xs xl:text-base'>
                    ${formatAmount(protocolToken?.price ?? 0)}
                  </Paragraph>
                ) : (
                  <Skeleton className='h-3.5 w-8 lg:h-5 lg:w-10' />
                )}
              </div>
            )}
            {account ? (
              isFeatureEnabled(currentProject.chain.id, FeatureFlag.Points) &&
              userPoints && (
                <div className='container-round flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-700 px-2 py-1.5 lg:gap-2 lg:p-2 lg:py-2.5 xl:px-3'>
                  <CircleImage
                    src={currentProject.branding.pointsLogo}
                    alt={`${currentProject.title} points logo`}
                    className='h-3.5 w-3.5 lg:h-4 lg:w-4 xl:h-5 xl:w-5'
                  />
                  <Paragraph className='text-[10px] font-medium lg:text-xs xl:text-base'>
                    {formatAmount(userPoints?.totalPoints ?? 0)}
                  </Paragraph>
                </div>
              )
            ) : (
              <div className='container-round flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-700 px-2 py-1.5 lg:gap-2 lg:p-2 lg:py-2.5 xl:px-3'>
                <CircleImage
                  src={currentProject.branding.tokenLogo}
                  alt={`${currentProject.title} points logo`}
                  className='h-3.5 w-3.5 lg:h-4 lg:w-4 xl:h-5 xl:w-5'
                />
              </div>
            )}
            {isDefiZoo && <ChainSelect t={t} />}
            <LanguageSelect />
            {!isSmallScreen() && <ConnectButton className='flex' />}
            {/* <Notification /> */}
            <TextIconButton className='lg:hidden' Icon={HamburgerIcon} onClick={() => setIsOpen(true)} />
          </div>
        </div>
        <Modal
          isOpen={isOpen}
          closeModal={() => {
            setIsOpen(false)
          }}
          title={
            selected ? (
              selected.label
            ) : (
              <Image
                priority
                width={106}
                height={60}
                className='h-auto w-[106px] cursor-pointer object-contain'
                src={currentProject.branding.logoUri}
                alt={currentProject.title}
              />
            )
          }
          isBack={!!selected}
          onClickHandler={() => {
            if (selected) {
              setSelected(null)
            } else {
              onLogoClick()
            }
          }}
          isIntl={!selected}
        >
          {selected ? (
            <div className='inline-flex w-full flex-col items-start justify-start gap-3 p-3'>
              {selected &&
                selected.sub.map((submenu, idx) => (
                  <div
                    className='flex h-[68px] cursor-pointer flex-col items-start justify-center gap-1 self-stretch rounded-lg p-3 transition-all hover:bg-neutral-800'
                    key={`submenu-${idx}`}
                    onClick={() => {
                      if (submenu.onClickHandler) {
                        submenu.onClickHandler()
                        setIsOpen(false)
                      }
                    }}
                  >
                    <TextHeading>{submenu.heading}</TextHeading>
                    <TextSubHeading>{submenu.subheading}</TextSubHeading>
                  </div>
                ))}
            </div>
          ) : (
            <>
              <div className='inline-flex w-full flex-col items-start justify-start gap-3 p-3'>
                {menus.map((menu, idx) => (
                  <div
                    className='inline-flex cursor-pointer items-center justify-between self-stretch rounded p-3 transition-all hover:bg-neutral-800'
                    key={`menu-${idx}`}
                    onClick={() => {
                      if (menu.onClickHandler) {
                        menu.onClickHandler()
                        setIsOpen(false)
                      } else {
                        setSelected(menu)
                      }
                    }}
                  >
                    <p className='font-medium text-neutral-200'>{menu.label}</p>
                    {menu.sub && <ArrowRightIcon className='h-4 w-4' />}
                  </div>
                ))}
              </div>
              <ModalFooter className='flex flex-col gap-2'>
                {isDefiZoo && <ChainMobileSelect t={t} />}
                <LanguageMobileSelect />
                <ConnectButton className='w-full' />
              </ModalFooter>
            </>
          )}
        </Modal>
        <TxnModal />
      </header>
      {pathname.startsWith('/dashboard') && (
        <div className='relative top-[108px] z-[45] w-full bg-neutral-900 p-4 backdrop-blur-2xl lg:top-[128px] lg:flex lg:px-60 lg:py-5'>
          <Tabs data={submenus} size={SizeTypes.Medium} />
        </div>
      )}
    </div>
  )
}

export default Header
