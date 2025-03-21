// src/components/ProtectedRoute.tsx
import { ReactNode } from 'react'
import { Redirect } from 'wouter'
import useAuthStore from '../store/useAuthStore'

type ProtectedRouteProps = {
    children: ReactNode
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

    if (!isAuthenticated) {
        return <Redirect to="/login" />
    }

    return <>{children}</>
}

export default ProtectedRoute
