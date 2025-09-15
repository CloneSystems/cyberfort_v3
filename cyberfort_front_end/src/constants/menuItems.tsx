// src/constants/menuItems.tsx
import {
    AuditOutlined, CheckCircleOutlined, CodeSandboxOutlined, CompassOutlined, CompressOutlined,
    EditOutlined,
    HomeOutlined, LayoutOutlined,
    LockOutlined, PaperClipOutlined, ProductOutlined,
    SettingOutlined, UsergroupAddOutlined, WifiOutlined, SecurityScanOutlined, HistoryOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import useAuthStore from '../store/useAuthStore';
import useUserStore from '../store/useUserStore';
import {Link} from "wouter"; // Update this path as needed

export type MenuItem = Required<MenuProps>['items'][number];

export const MenuItems = () => {
    const { isAuthenticated } = useAuthStore();
    const { current_user } = useUserStore();

    const items: MenuItem[] = [

        { key: '1.1', label: <Link href="/home">Dashboard</Link>, icon: <HomeOutlined />},
        { key: '1.2', label: <Link href="/product_registration">Product Registration</Link>, icon: <ProductOutlined />},
        {key: '1.3', label: <Link href="/policies_registration">Policies Registration</Link>, icon: <AuditOutlined />,},
        {key: '1.4', label: <Link href="/risk_registration">Risk Registration</Link>, icon: <CompassOutlined />,},
        { key: '1.5', label: <Link href="/assessments">Assessments</Link>, icon: <EditOutlined />},
        { key: '1.6', label: <Link href="/objectives_checklist">Objectives Checklist</Link>, icon: <CheckCircleOutlined />},
        {key: '1.7', label: <Link href="/update_password">Update Password</Link>, icon: <LockOutlined />,},
    ];

    if (isAuthenticated && current_user) {
        // Only super_admin can see "Manage Organizations" and "Settings"
        if (current_user.role_name === 'super_admin') {
            items.push(
                { key: '3.1', label: <Link href="/user_management">Manage Organizations</Link>, icon: <UsergroupAddOutlined /> },
                { key: '4.1', label: <Link href="/settings">Settings</Link>, icon: <SettingOutlined /> }
            );
        }
        
        // Only super_admin and org_admin can see "Admin Area", "History Area" and "Manage Sources" (hide from org_user)
        if (current_user.role_name === 'super_admin' || current_user.role_name === 'org_admin') {
            items.push(
                { key: '3.2', label: <Link href="/framework_management">Manage Sources</Link>, icon: <PaperClipOutlined /> },
                { key: '3.3', label: <Link href="/admin">Admin Area</Link>, icon: <SecurityScanOutlined /> },
                { key: '3.4', label: <Link href="/history">History Area</Link>, icon: <HistoryOutlined /> }
            );
        }
    }

    items.push(
        { key: '2.1.1', label: <Link href="/zap">Web App Scanner</Link>, icon: <LayoutOutlined />},
        { key: '2.1.2', label: <Link href="/nmap">Network Scanner</Link>, icon: <WifiOutlined />},
        { key: '2.2.1', label: <Link href="/semgrep">Code Analysis</Link>, icon: <CodeSandboxOutlined />},
        { key: '2.2.2', label: <Link href="/osv">Dependency Analysis</Link>, icon: <CompressOutlined />},
    )

    return items;
};
