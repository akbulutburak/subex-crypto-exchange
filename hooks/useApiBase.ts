import { useMemo } from 'react'

export function useApiBase() {
  return useMemo(() => {
    return process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:7070'
  }, [])
}