'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useChainId, useSwitchChain } from 'wagmi'

import AnimatedBorderBox from '@/components/animatedBorderBox'
import { TextIconButton } from '@/components/buttons/IconButton'
import Faucet from '@/components/Faucet'
import Modal, { ModalFooter } from '@/components/modal'
import { isDefiZoo, projectContent, SUPPORTED_CHAINS } from '@/config'
import { injectiveEvmTestnet } from '@/config/chains'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { AuthToken } from '@/constant'
import { SizeTypes } from '@/constant/type'
import { useProject } from '@/context/ProjectProvider'
import { useSignWallet } from '@/hooks/useSignWallet'
import useWallet from '@/hooks/useWallet'
import { cn, formatAmount, goToDoc, isSmallScreen } from '@/lib/utils'
import TxnModal from '@/modules/TxnModal'
import { useProtocolToken } from '@/state/assets'
// import { useLocaleSettings } from '@/stateV1/settings/hooks'
import { ArrowRightIcon, ChevronDownIcon, HamburgerIcon } from '@/svgs'

// import { Notification } from './Notification'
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

/* const langs = [
  { img: '/images/en.png', lang: LOCALES.en, label: 'English' },
  { img: '/images/zh.png', lang: LOCALES.zh, label: '中文' },
] */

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

/* function LanguageSelect() {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)
  const { locale, updateLanguage } = useLocaleSettings()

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

  const selected = useMemo(() => langs.find(ele => ele.lang === locale), [locale])

  return (
    <div className={cn('relative')} ref={wrapperRef}>
      <CircleImage
        alt='lang'
        className='mx-2 h-5 w-5 cursor-pointer'
        src={selected.img}
        onClick={() => setOpen(!open)}
      />
      <div
        className={cn(
          'visible absolute right-0 z-10 mt-2 flex-col items-start justify-start gap-1',
          'rounded-xl border border-neutral-600 bg-neutral-800 p-2 opacity-100 shadow',
          'transition-all duration-150 ease-out',
          !open && 'invisible opacity-0',
        )}
      >
        {langs.map((item, idx) => (
          <div
            className={cn(
              'inline-flex w-full cursor-pointer flex-col items-start justify-center gap-1',
              'rounded-md p-3 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:text-neutral-50',
            )}
            key={`dropdown-${idx}`}
            onClick={async () => {
              if (locale !== item.lang) {
                updateLanguage(item.lang)
              }
              setOpen(false)
            }}
          >
            <div className='flex items-center gap-2'>
              <CircleImage src={item.img} alt={item.lang} className='h-5 w-5' />
              <TextHeading className='text-nowrap'>{item.label}</TextHeading>
              {locale === item.lang && <div className='h-2 w-2 rounded-full bg-primary-600' />}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
} */

function Header() {
  const [selected, setSelected] = useState(null)
  const [openMenu, setOpenMenu] = useState(null)
  const [isOpen, setIsOpen] = useState(false)
  const { currentProject, currentFeatures } = useProject()

  const router = useRouter()
  const { push } = router
  const pathname = usePathname()
  const { account } = useWallet()
  const { data: protocolToken } = useProtocolToken()
  const t = useTranslations()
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
        label: t('Swap'),
        active: pathname.includes('/swap'),
        onClickHandler: () => push('/swap'),
      },
      isFeatureEnabled(chainId, FeatureFlag.PreMining)
        ? {
            label: t('Pre Mining'),
            active: pathname.includes('/mining'),
            onClickHandler: () => {
              push('/mining')
            },
            onMouseEnter: () => router.prefetch('/mining'),
            isHighlight: true,
          }
        : isFeatureEnabled(chainId, FeatureFlag.SingleDeposit)
          ? {
              label: t('Single Deposits'),
              active: pathname.includes('/single-deposits'),
              onClickHandler: () => {
                push('/single-deposits')
              },
              isHighlight: true,
            }
          : null,
      isFeatureEnabled(chainId, FeatureFlag.Pools)
        ? {
            label: t('Pools'),
            active: pathname.includes('/pools'),
            onClickHandler: () => {
              push('/pools')
            },
            onMouseEnter: () => router.prefetch('/pools'),
          }
        : null,
      isFeatureEnabled(chainId, FeatureFlag.Ido)
        ? {
            label: t('IDO'),
            active: pathname.includes('/ido'),
            onClickHandler: () => {
              push('/ido')
            },
            onMouseEnter: () => router.prefetch('/ido'),
            isHighlight: true,
          }
        : null,
      isFeatureEnabled(chainId, FeatureFlag.Dashboard)
        ? {
            label: t('Dashboard'),
            active: pathname.includes('/dashboard'),
            sub: [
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
            ],
          }
        : null,
      {
        label: 'More',
        active: pathname.includes('/analytics') || pathname.includes('/protocols') || pathname.includes('/bridge'),
        sub: [
          isFeatureEnabled(chainId, FeatureFlag.Dashboard)
            ? {
                heading: t('Analytics'),
                subheading: t('See platform data'),
                onClickHandler: () => push('/analytics'),
              }
            : null,
          {
            heading: t('Bridge'),
            subheading: `${t('Bridge to')} ${currentProject.chain.name}`,
            onClickHandler: () => (currentFeatures?.squidBridge ? push('/bridge') : goToDoc(currentProject?.bridge)),
          },
          isFeatureEnabled(chainId, FeatureFlag.Dashboard)
            ? {
                heading: t('Incentives'),
                subheading: `${t('Add Bribes & Gauges to')} ${currentProject.title}`,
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
        ].filter(Boolean),
      },
    ].filter(Boolean)
  }, [t, pathname, currentProject, push, currentFeatures?.squidBridge, router])

  const submenus = useMemo(() => {
    const subs = [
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
    ]
    return subs
  }, [pathname, push])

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

  return (
    <div>
      <header className='fixed top-0 z-50 inline-flex h-[64px] w-full flex-col items-start justify-start bg-opacity-20 backdrop-blur-2xl lg:h-[92px]'>
        <div className='flex items-center justify-between self-stretch p-4 backdrop-blur-xl lg:px-10 lg:pb-6 lg:pt-3'>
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
                    className='flex items-center justify-center py-3'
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
          <div className='inline-flex items-center gap-2'>
            <div className='flex items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-700 p-2 lg:py-2.5 xl:px-3'>
              <CircleImage
                src={currentProject.branding.tokenLogo}
                alt={`${currentProject.title} token logo`}
                className='h-4 w-4 lg:h-5 lg:w-5'
              />
              {isFeatureEnabled(currentProject.chain.id, FeatureFlag.ProtocolTokenIsLive) ? (
                protocolToken?.price > 0 ? (
                  <Paragraph className='text-xs font-medium lg:text-base'>
                    ${formatAmount(protocolToken?.price ?? 0)}
                  </Paragraph>
                ) : (
                  <Skeleton className='h-5 w-10' />
                )
              ) : (
                <></>
              )}
            </div>
            {isDefiZoo && <ChainSelect t={t} />}
            {/* <LanguageSelect /> */}
            {!isSmallScreen() && (
              <>
                {currentProject.chain.id === injectiveEvmTestnet.id && <Faucet />}
                <ConnectButton className='flex' />
              </>
            )}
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
                {currentProject.chain.id === injectiveEvmTestnet.id && <Faucet />}
                <ConnectButton className='w-full' />
              </ModalFooter>
            </>
          )}
        </Modal>
        <TxnModal />
      </header>
      {pathname.startsWith('/dashboard') && (
        <div className='fixed top-[64px] z-[45] w-full bg-neutral-900 p-4 backdrop-blur-2xl lg:top-[92px] lg:flex lg:px-60 lg:py-5'>
          <Tabs data={submenus} size={SizeTypes.Medium} />
        </div>
      )}
    </div>
  )
}

export default Header
