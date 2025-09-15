import { useQuery } from '@tanstack/react-query'
import { useApiBase } from './useApiBase'

interface Session {
  id: string
  userId: number
  createdAt: string
  expiresAt: string
  user?: {
    id: number
    email: string
    name: string
    createdAt: string
    isVerified: boolean
  }
}

export function useSession() {
  const apiBase = useApiBase()
  
  return useQuery({
    queryKey: ['session'],
    queryFn: async (): Promise<Session | null> => {
      try {
        // First check if we have stored session
        const storedSession = localStorage.getItem('session')
        if (storedSession) {
          const parsed = JSON.parse(storedSession)
          // If already has user data, return it
          if (parsed.user) {
            return parsed
          }
        }
        
        // Challenge requirement: Get session from me endpoint
        const meResponse = await fetch(`${apiBase}/api/v1/me`)
        const sessions = await meResponse.json()
        
        if (sessions.length === 0) {
          return null
        }

        // If we have stored session with sessionId, try to find matching session
        if (storedSession) {
          const parsed = JSON.parse(storedSession)
          if (parsed.id) {
            // Find session with matching ID
            const matchingSession = sessions.find((s: any) => s.id === parsed.id)
            if (matchingSession) {
              const userResponse = await fetch(`${apiBase}/api/v1/users/${matchingSession.userId}`)
              const user = await userResponse.json()
              
              const fullSession = {
                ...matchingSession,
                user: user
              }
              
              localStorage.setItem('session', JSON.stringify(fullSession))
              return fullSession
            }
          }
        }
        
        // Fallback: take first session (for backwards compatibility)
        const session = sessions[0]
        
        // Challenge requirement: Fetch user details using userId
        const userResponse = await fetch(`${apiBase}/api/v1/users/${session.userId}`)
        const user = await userResponse.json()
        
        const fullSession = {
          ...session,
          user: user
        }
        
        // Update localStorage with full session data
        localStorage.setItem('session', JSON.stringify(fullSession))
        
        return fullSession
      } catch (error) {
        console.error('Session fetch failed:', error)
        // Clear invalid session
        localStorage.removeItem('session')
        return null
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 1,
  })
}