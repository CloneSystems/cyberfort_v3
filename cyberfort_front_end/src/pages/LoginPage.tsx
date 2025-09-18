// src/pages/LoginPage.tsx
import {useEffect, useState} from 'react'
import { useLocation } from 'wouter'
import useAuthStore from '../store/useAuthStore'
import useUserStore from '../store/useUserStore'
import * as React from "react";
import '../index.css'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const login = useAuthStore((state) => state.login)
    const { fetchCurrentUser } = useUserStore()
    const [location, setLocation] = useLocation()

    useEffect(() => {
        console.log(location)
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const result = await login(email, password)
            if (result.success) {
                // Fetch current user information after successful login
                await fetchCurrentUser()
                setLocation('/home')
            } else {
                setError(result.error || 'Login failed. Please try again.')
            }
        } catch (error) {
            setError('Login failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100vh', padding: '0px', margin: '0px' }}>
            {/*If the value before `&&` (in this case `error`) is truthy, then the JSX expression after `&&` is rendered*/}

            <form onSubmit={handleSubmit} style={{ minWidth: '300px',width:'50%',maxWidth:'700px', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {/*// Maintains aspect ratio (87px/776px ≈ 11.2%)*/}
                <div className={'login-logo'}></div>
                <input className={'login-input'} type="text" id="email" placeholder={"Email"} value={email} onChange={(e) => setEmail(e.target.value)} required />
                <input className={'login-input'} type="password" id="password" placeholder={'Password'} value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button className={'login-button'} type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </button>
                <p style={{ marginTop: '1rem', color: '#666' }}>
                    Don't have an account?{' '}
                    <a 
                        href="#" 
                        onClick={() => setLocation('/register')}
                        style={{ color: '#1890ff', textDecoration: 'none' }}
                    >
                        Register here
                    </a>
                </p>
                <div>{error && <p style={{ color: 'red' }}>{error}</p>}</div>
            </form>
        </div>
    )
}
