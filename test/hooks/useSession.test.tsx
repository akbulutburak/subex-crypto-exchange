import React, { ReactNode } from 'react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useSession } from '@/hooks/useSession'

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })
  
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}

describe('useSession', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('should return loading state initially', () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue([])
    })

    const { result } = renderHook(() => useSession(), {
      wrapper: createWrapper()
    })
    
    expect(result.current.isLoading).toBe(true)
    expect(result.current.data).toBeUndefined() // React Query default
  })

  it('should fetch session data successfully', async () => {
    const mockSessionData = [{ 
      id: "session_001",
      userId: 1, 
      createdAt: "2025-09-12T10:00:00Z",
      expiresAt: "2025-09-13T10:00:00Z"
    }]
    
    const mockUserData = {
      id: 1,
      email: "alice@demo.com",
      name: "Alice Johnson",
      createdAt: "2025-09-01T00:00:00Z",
      isVerified: true
    }

    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue(mockSessionData)
      })
      .mockResolvedValueOnce({
        ok: true,
        json: vi.fn().mockResolvedValue(mockUserData)
      })

    const { result } = renderHook(() => useSession(), {
      wrapper: createWrapper()
    })
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    // Hook returns session with user data attached
    expect(result.current.data).toEqual({
      id: "session_001",
      userId: 1, 
      createdAt: "2025-09-12T10:00:00Z",
      expiresAt: "2025-09-13T10:00:00Z",
      user: mockUserData
    })
  })

  it('should handle empty session response', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue([])
    })

    const { result } = renderHook(() => useSession(), {
      wrapper: createWrapper()
    })
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })
    
    expect(result.current.data).toBeNull()
  })

  it('should handle API errors gracefully', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('API Error'))

    const { result } = renderHook(() => useSession(), {
      wrapper: createWrapper()
    })
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    // Hook catches errors and returns null, so React Query considers it successful
    expect(result.current.data).toBeNull()
    expect(result.current.error).toBeNull() // No error because hook handled it internally
  })
})