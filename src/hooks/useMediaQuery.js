import { useSyncExternalStore } from 'react'

/** Trả về true khi media query khớp, tự cập nhật khi đổi kích thước màn hình */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}
