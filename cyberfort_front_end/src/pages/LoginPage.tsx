// src/pages/LoginPage.tsx
import {useEffect, useState} from 'react'
import { useLocation } from 'wouter'
import useAuthStore from '../store/useAuthStore'
import useUserStore from '../store/useUserStore'
import { notification } from 'antd'
import { cyberfort_back_end_rest_api } from '../constants/urls'
import * as React from "react";
import '../index.css'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showForgotPassword, setShowForgotPassword] = useState(false)
    const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false)
    const login = useAuthStore((state) => state.login)
    const { fetchCurrentUser } = useUserStore()
    const [location, setLocation] = useLocation()
    const [api, contextHolder] = notification.useNotification()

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

    const handleForgotPassword = async () => {
        // Basic email validation
        if (!email || email.trim() === '') {
            api.error({
                message: 'Email Required',
                description: 'Please enter your email address to reset your password.',
                duration: 4,
            });
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            api.error({
                message: 'Invalid Email',
                description: 'Please enter a valid email address.',
                duration: 4,
            });
            return;
        }

        setForgotPasswordLoading(true);

        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/auth/forgot-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email })
            });

            if (response.ok) {
                api.success({
                    message: 'Password Reset Email Sent',
                    description: 'If your email address exists in our system, a temporary password has been sent. Please check your inbox.',
                    duration: 8,
                });
                setShowForgotPassword(false);
            } else {
                api.error({
                    message: 'Request Failed',
                    description: 'Unable to process password reset request. Please try again.',
                    duration: 4,
                });
            }
        } catch (error) {
            console.error('Forgot password error:', error);
            api.error({
                message: 'Request Failed',
                description: 'Network error. Please try again.',
                duration: 4,
            });
        } finally {
            setForgotPasswordLoading(false);
        }
    };

    return (
        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100vh', padding: '0px', margin: '0px', position: 'relative' }}>
            {contextHolder}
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

                <p style={{ marginTop: '0.5rem', color: '#666', fontSize: '0.9rem', textAlign: 'center' }}>
                    Forgot your password?{' '}
                    <a
                        href="#"
                        onClick={handleForgotPassword}
                        style={{
                            color: forgotPasswordLoading ? '#cccccc' : '#1890ff',
                            textDecoration: 'none',
                            cursor: forgotPasswordLoading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {forgotPasswordLoading ? 'Sending...' : 'Reset password'}
                    </a>
                </p>
                <div>{error && <p style={{ color: 'red' }}>{error}</p>}</div>
            </form>
            <div style={{position: 'absolute', bottom: '20px', display: 'flex', gap: '15px', padding: '15px 30px', background: '#999', borderRadius: '8px'}}>
                <img src="/eu_union_logo.svg" alt="EU Union Logo" style={{height: '30px'}} />
                <img src="/eccc_logo.svg" alt="ECCC Logo" style={{height: '30px'}} />
            </div>
        </div>
    )
}
