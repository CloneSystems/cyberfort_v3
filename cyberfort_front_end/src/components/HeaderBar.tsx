// src/components/HeaderBar.tsx
// import { Link } from 'wouter'
import useAuthStore from '../store/useAuthStore'

import {UserOutlined} from "@ant-design/icons";
import useUserStore from "../store/useUserStore.ts";

export default function HeaderBar() {
    const { logout } = useAuthStore()
    const { current_user } = useUserStore()

    return (
        <div className={'headerbar-parent'}>
            <img src="/cyberfort_logo.png" alt="CyberFort Logo" className="headerbar-logo-main" />
            <div className={'headerbar-user'}>
                <UserOutlined style={{ fontSize: '40px' }} />
                <span style={{marginLeft:'10px'}}>{current_user.email}</span>
                {current_user?.organisation_logo && (
                    <div className="headerbar-org-logo-container-inline">
                        <img 
                            src={current_user.organisation_logo} 
                            alt={`${current_user.organisation_name} Logo`} 
                            className="headerbar-org-logo-inline"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                    </div>
                )}
                <button onClick={logout} style={{marginLeft:'10px'}} className={'headerbar-logout-button'}>Logout</button>
            </div>
        </div>
    )
}
