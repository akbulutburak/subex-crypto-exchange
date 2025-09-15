import { useCallback, useRef, useEffect } from 'react'

interface AbortableFetchOptions extends RequestInit {
  timeout?: number
}

interface AbortableFetchReturn<T> {
  execute: (url: string, options?: AbortableFetchOptions) => Promise<T>
  abort: () => void
  isAborted: boolean
}

export function useAbortableFetch<T = any>(): AbortableFetchReturn<T> {
  const abortControllerRef = useRef<AbortController | null>(null)
  const isAbortedRef = useRef(false)

  const abort = useCallback(() => {
    if (abortControllerRef.current && !abortControllerRef.current.signal.aborted) {
      abortControllerRef.current.abort()
      isAbortedRef.current = true
    }
  }, [])

  const execute = useCallback(async (url: string, options: AbortableFetchOptions = {}): Promise<T> => {
    // Cancel previous request if exists
    abort()

    // Create new AbortController
    abortControllerRef.current = new AbortController()
    isAbortedRef.current = false

    const { timeout = 10000, ...fetchOptions } = options

    try {
      // Setup timeout
      const timeoutId = setTimeout(() => {
        if (abortControllerRef.current) {
          abortControllerRef.current.abort()
        }
      }, timeout)

      const response = await fetch(url, {
        ...fetchOptions,
        signal: abortControllerRef.current.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        isAbortedRef.current = true
        throw new Error('Request was aborted')
      }
      throw error
    }
  }, [abort])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abort()
    }
  }, [abort])

  return {
    execute,
    abort,
    isAborted: isAbortedRef.current
  }
}