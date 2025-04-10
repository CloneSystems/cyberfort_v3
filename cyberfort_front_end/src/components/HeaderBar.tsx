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
            <img src="/src/assets/cra_logo.png" alt="Logo" className="headerbar-logo" />
            <div className={'headerbar-user'}>
                <UserOutlined style={{ fontSize: '40px' }} />
                <span style={{marginLeft:'10px'}}>{current_user.email}</span>
                <button onClick={logout} style={{marginLeft:'10px'}} className={'headerbar-logout-button'}>Logout</button>
            </div>
        </div>
    )
}
