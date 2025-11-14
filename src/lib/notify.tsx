import { toast } from 'react-toastify'
import { linea } from 'viem/chains'

import { ErrorMessage, SuccessMessage, WarnMessage } from '@/components/message'
import { SupportedChainIds } from '@/config'
import { TxHash } from '@/types'

export function successToast(
  title: string,
  hash: TxHash | null = null,
  chainId: SupportedChainIds = linea.id,
  icon: React.ReactNode | null = null,
  translate: boolean = true,
  desc: string | undefined = undefined,
  autoClose: number | undefined = undefined,
) {
  toast.success(
    <SuccessMessage title={title} hash={hash} chainId={chainId} icon={icon} translate={translate} desc={desc} />,
    {
      icon: false,
      ...(autoClose !== undefined && { autoClose }),
    },
  )
}

export function errorToast(
  title: string,
  desc: string,
  icon: React.ReactNode | null = null,
  translate: boolean = true,
  options: Record<string, any> = {},
) {
  toast.error(<ErrorMessage title={title} desc={desc} icon={icon} translate={translate} />, {
    ...options,
    icon: false,
  })
}

export function warnToast(desc: string, params: Record<string, any> | undefined = undefined) {
  toast.error(<WarnMessage desc={desc} params={params} />, {
    icon: false,
  })
}
