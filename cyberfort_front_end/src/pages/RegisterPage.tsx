import {useEffect, useState} from 'react'
import { useLocation } from 'wouter'
import useUserStore from '../store/useUserStore'
import { Select, notification } from 'antd'
import { cyberfort_back_end_rest_api } from '../constants/urls'
import '../index.css'

export default function RegisterPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [selectedOrgId, setSelectedOrgId] = useState<string>('')
    const [selectedRoleId, setSelectedRoleId] = useState<string>('')
    const [error, setError] = useState('')
    const [orgAdminExists, setOrgAdminExists] = useState(false)
    
    const [, setLocation] = useLocation()
    const [api, contextHolder] = notification.useNotification()
    
    const { 
        loading 
    } = useUserStore()

    const [organisations, setOrganisations] = useState<any[]>([])
    const [roles, setRoles] = useState<any[]>([])

    useEffect(() => {
        fetchPublicOrganisations()
        fetchPublicRoles()
    }, [])

    const fetchPublicOrganisations = async () => {
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/auth/organisations`)
            if (response.ok) {
                const data = await response.json()
                setOrganisations(data)
            }
        } catch (error) {
            console.error('Error fetching organisations:', error)
        }
    }

    const fetchPublicRoles = async () => {
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/auth/roles`)
            if (response.ok) {
                const data = await response.json()
                setRoles(data)
            }
        } catch (error) {
            console.error('Error fetching roles:', error)
        }
    }

    useEffect(() => {
        if (selectedOrgId) {
            checkOrgAdminExists()
        }
    }, [selectedOrgId])

    const checkOrgAdminExists = async () => {
        if (selectedOrgId) {
            try {
                const response = await fetch(`${cyberfort_back_end_rest_api}/auth/check-org-admin`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ id: selectedOrgId })
                })
                
                if (response.ok) {
                    const data = await response.json()
                    setOrgAdminExists(data.has_admin)
                    
                    // If org_admin exists and current selection is org_admin, reset role selection
                    if (data.has_admin && roles.find(role => role.id === selectedRoleId)?.role_name === 'org_admin') {
                        setSelectedRoleId('')
                    }
                }
            } catch (error) {
                console.error('Error checking org admin:', error)
            }
        }
    }

    // Filter roles to only show org_admin and org_user
    const availableRoles = roles.filter(role => 
        role.role_name === 'org_admin' || role.role_name === 'org_user'
    ).filter(role => {
        // If org_admin exists in selected org, don't show org_admin role
        if (orgAdminExists && role.role_name === 'org_admin') {
            return false
        }
        return true
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        // Validation
        if (!email || !password || !confirmPassword || !selectedOrgId || !selectedRoleId) {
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

        try {
            // Call registration API
            const response = await fetch(`${cyberfort_back_end_rest_api}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password,
                    role_id: selectedRoleId,
                    organisation_id: selectedOrgId
                })
            })

            if (response.ok) {
                api.success({
                    message: 'Registration Successful',
                    description: 'Your account has been created. Please login.',
                    duration: 4,
                })
                setLocation('/login')
            } else {
                const errorData = await response.json()
                setError(errorData.detail || 'Registration failed')
            }
        } catch (error) {
            console.error('Registration error:', error)
            setError('Registration failed. Please try again.')
        }
    }

    return (
        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'100vh', padding: '0px', margin: '0px' }}>
            {contextHolder}
            <form onSubmit={handleSubmit} style={{ minWidth: '300px',width:'50%',maxWidth:'700px', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div className={'login-logo'}></div>
                <h2 style={{ marginBottom: '2rem', color: '#333' }}>Register</h2>
                
                <Select
                    showSearch
                    placeholder="Select Organization"
                    value={selectedOrgId || undefined}
                    onChange={(value) => setSelectedOrgId(value)}
                    options={organisations.map(org => ({
                        value: org.id,
                        label: org.name,
                    }))}
                    filterOption={(input, option) =>
                        (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())
                    }
                    style={{
                        width: '50%',
                        height: '35px',
                        marginTop: '1rem'
                    }}
                />

                <Select
                    showSearch
                    placeholder="Select Role"
                    value={selectedRoleId || undefined}
                    onChange={(value) => setSelectedRoleId(value)}
                    disabled={!selectedOrgId}
                    options={availableRoles.map(role => ({
                        value: role.id,
                        label: role.role_name,
                    }))}
                    style={{
                        width: '50%',
                        height: '35px',
                        marginTop: '1rem'
                    }}
                />

                {orgAdminExists && (
                    <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '1rem', textAlign: 'center' }}>
                        This organization already has an admin. Only user role is available.
                    </p>
                )}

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