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
    const [resendLoading, setResendLoading] = useState(false)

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

    const handleResendVerification = async () => {
        // Basic email validation
        if (!email || email.trim() === '') {
            api.error({
                message: 'Email Required',
                description: 'Please enter your email address to resend verification.',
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

        setResendLoading(true);
        setError('');

        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/auth/resend-verification`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email })
            });

            if (response.ok) {
                api.success({
                    message: 'Verification Email Resent',
                    description: 'A new verification email has been sent. Please check your inbox and spam folder.',
                    duration: 6,
                });
            } else {
                const errorData = await response.json();
                api.error({
                    message: 'Resend Failed',
                    description: errorData.detail || 'Failed to resend verification email.',
                    duration: 6,
                });
            }
        } catch (error) {
            console.error('Resend verification error:', error);
            api.error({
                message: 'Resend Failed',
                description: 'Failed to resend verification email. Please try again.',
                duration: 4,
            });
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100vh', padding: '0px', margin: '0px', position: 'relative' }}>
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

                <p style={{ marginTop: '0.5rem', color: '#666', fontSize: '0.9rem', textAlign: 'center' }}>
                    Didn't receive verification email?{' '}
                    <a
                        href="#"
                        onClick={handleResendVerification}
                        style={{
                            color: resendLoading ? '#cccccc' : '#1890ff',
                            textDecoration: 'none',
                            cursor: resendLoading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {resendLoading ? 'Sending...' : 'Resend verification email'}
                    </a>
                </p>

                {error && <p style={{ color: 'red', marginTop: '1rem' }}>{error}</p>}
            </form>
            <div style={{position: 'absolute', bottom: '20px', display: 'flex', gap: '15px', padding: '15px 30px', background: '#999', borderRadius: '8px'}}>
                <img src="/eu_union_logo.svg" alt="EU Union Logo" style={{height: '30px'}} />
                <img src="/eccc_logo.svg" alt="ECCC Logo" style={{height: '30px'}} />
            </div>
        </div>
    )
}