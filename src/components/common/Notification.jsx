'use client'

import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
// import { toast } from 'react-toastify'
import 'dayjs/locale/en'
import 'dayjs/locale/zh'

// import { fetchUserNotifcations, useMarkNotificationRead } from '@/hooks/useNotifications'
import useWallet from '@/hooks/useWallet'
import { BellIcon } from '@/svgs'

import { EmphasisIconButton } from '../buttons/IconButton'
import Popover from '../popover'
import { TextHeading } from '../typography'

export function Notification() {
  const { account } = useWallet()
  const { t } = useTranslation()
  const audioRef = useRef()
  // const { setCountNoti } = useTitleNotiContext()
  // const { data: notifications, mutate } = useSWR(
  //   ['notifications', account?.toLowerCase()],
  //   () => fetchUserNotifcations(account),
  //   {
  //     refreshInterval: 60000,
  //   },
  // )

  // useEffect(() => setCountNoti(notifications?.filter(item => !item.isRead).length || 0), [notifications, setCountNoti])

  // const { markRead } = useMarkNotificationRead()

  // const markNotiAsRead = useCallback(
  //   async (id, type) => {
  //     await markRead(id, type)
  //     mutate()
  //   },
  //   [markRead, mutate],
  // )

  // const handleNewNotification = useCallback(
  //   data => {
  //     if (data.newNotification) {
  //       toast.success(
  //         <NotificationItem
  //           notification={data.newNotification}
  //           markRead={markNotiAsRead}
  //           afterClassName='after:right-1'
  //         />,
  //         {
  //           icon: false,
  //           className: 'min-w-[350px]',
  //         },
  //       )
  //       mutate()
  //       const { current } = audioRef
  //       if (current) {
  //         current.play()
  //       }
  //     }
  //   },
  //   [markNotiAsRead, mutate],
  // )

  // useNotificationsSubscription(handleNewNotification)

  // Commenting out since notifications functionality is not implemented yet
  // const hasUnread = useMemo(() => notifications?.some(item => !item.isRead), [notifications])

  return (
    <>
      {/* Modifying condition to only check account since notifications is not implemented */}
      {account && (
        <Popover
          triggerElement={
            <EmphasisIconButton
              Icon={BellIcon}
              // Removing hasUnread conditional styling for now
              className=''
            />
          }
        >
          <div className='mx-2 flex items-center justify-between'>
            <TextHeading className='text-xl'>{t('Notifications')}</TextHeading>
            {/* Commenting out hasUnread section
            {hasUnread && (
              <TextButton className='p-1 text-sm' onClick={() => markNotiAsRead(null)}>
                {t('Mark All As Read')}
              </TextButton>
            )}
            */}
          </div>
          {/* Notification items section already commented out */}
        </Popover>
      )}
      <audio ref={audioRef} className='hide'>
        <source src='/sounds/notification_sound.mp3' type='audio/mp3' />
        <track src='captions_en.vtt' kind='captions' srcLang='en' label='english_captions' />
      </audio>
    </>
  )
}
