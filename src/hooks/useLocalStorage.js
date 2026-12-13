import { useEffect, useState } from 'react'

/** useState có lưu vào localStorage */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? { ...initialValue, ...JSON.parse(raw) } : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* bộ nhớ đầy hoặc bị chặn – bỏ qua */
    }
  }, [key, value])

  return [value, setValue]
}
