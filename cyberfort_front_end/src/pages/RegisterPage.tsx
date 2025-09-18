import {useState} from 'react'
import { useLocation } from 'wouter'
import useUserStore from '../store/useUserStore'
import { notification } from 'antd'
import { cyberfort_back_end_rest_api } from '../constants/urls'
import '../index.css'

export default function RegisterPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const [, setLocation] = useLocation()
    const [api, contextHolder] = notification.useNotification()


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        // Validation
        if (!email || !password || !confirmPassword) {
            setError('All fields are required')
            return
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match')
            return
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long')
            return
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            setError('Please enter a valid email address')
            return
        }

        setLoading(true)

        try {
            // Call registration API with email verification
            const response = await fetch(`${cyberfort_back_end_rest_api}/auth/register-with-verification`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password
                })
            })

            if (response.ok) {
                api.success({
                    message: 'Registration Email Sent',
                    description: 'Please check your email and click the verification link to complete registration.',
                    duration: 6,
                })
                setLocation('/login')
            } else {
                const errorData = await response.json()
                setError(errorData.detail || 'Registration failed')
            }
        } catch (error) {
            console.error('Registration error:', error)
            setError('Registration failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100vh', padding: '0px', margin: '0px' }}>
            {contextHolder}
            <form onSubmit={handleSubmit} style={{ minWidth: '300px',width:'50%',maxWidth:'700px', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div className={'login-logo'}></div>
                <h2 style={{ marginBottom: '2rem', color: '#333' }}>Register</h2>
                
                <p style={{ marginBottom: '1rem', color: '#666', textAlign: 'center', fontSize: '0.9rem' }}>
                    Enter your email and password. A verification email will be sent to complete your registration.
                </p>

                <input 
                    className={'login-input'} 
                    type="email" 
                    placeholder="Email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                />
                
                <input 
                    className={'login-input'} 
                    type="password" 
                    placeholder="Password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                />
                
                <input 
                    className={'login-input'} 
                    type="password" 
                    placeholder="Confirm Password" 
                    value={confirmPassword} 
                    onChange={(e) => setConfirmPassword(e.target.value)} 
                    required 
                />
                
                <button 
                    className={'login-button'} 
                    type="submit" 
                    disabled={loading}
                >
                    {loading ? 'Registering...' : 'Register'}
                </button>
                
                <p style={{ marginTop: '1rem', color: '#666' }}>
                    Already have an account?{' '}
                    <a 
                        href="#" 
                        onClick={() => setLocation('/login')}
                        style={{ color: '#1890ff', textDecoration: 'none' }}
                    >
                        Login here
                    </a>
                </p>
                
                {error && <p style={{ color: 'red', marginTop: '1rem' }}>{error}</p>}
            </form>
        </div>
    )
}