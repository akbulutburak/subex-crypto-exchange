import { useState, useCallback } from 'react'

interface UseClipboardReturn {
  copy: (text: string) => Promise<void>
  copied: boolean
  error: Error | null
}

export function useClipboard(resetDelay: number = 2000): UseClipboardReturn {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setError(null)
      
      setTimeout(() => {
        setCopied(false)
      }, resetDelay)
    } catch (err) {
      setError(err as Error)
      setCopied(false)
    }
  }, [resetDelay])

  return { copy, copied, error }
}