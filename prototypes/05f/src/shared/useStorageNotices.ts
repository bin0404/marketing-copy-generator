import { useEffect } from 'react'
import { subscribeStorageNotices } from './storage'
/** Feed storage failures/recovery into each page's existing feedback component. */
export function useStorageNotices(notify: (message: string) => void) {
  useEffect(() => subscribeStorageNotices(notify), [notify])
}
