// src/components/ProtectedRoute.tsx
import { ReactNode, useEffect } from 'react'
import { Redirect } from 'wouter'
import useAuthStore from '../store/useAuthStore'
import useUserStore from '../store/useUserStore'

type ProtectedRouteProps = {
    children: ReactNode
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
    const { fetchCurrentUser, current_user } = useUserStore()

    useEffect(() => {
        // Fetch current user information if authenticated and current_user is empty
        if (isAuthenticated && (!current_user || !current_user.email)) {
            fetchCurrentUser()
        }
    }, [isAuthenticated, current_user, fetchCurrentUser])

    if (!isAuthenticated) {
        return <Redirect to="/login" />
    }

    return <>{children}</>
}

export default ProtectedRoute
