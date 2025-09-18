// src/constants/menuItems.tsx
import {
    AuditOutlined, CheckCircleOutlined, CodeSandboxOutlined, CompassOutlined, CompressOutlined,
    EditOutlined,
    HomeOutlined, LayoutOutlined,
    LockOutlined, PaperClipOutlined, ProductOutlined,
    SettingOutlined, UsergroupAddOutlined, WifiOutlined, SecurityScanOutlined, HistoryOutlined,
    SafetyOutlined, RadarChartOutlined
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
        // Create Admin Area parent menu with child items based on user role
        const adminAreaChildren: MenuItem[] = [];

        // Only super_admin can see "Organizations" and "Settings"
        if (current_user.role_name === 'super_admin') {
            adminAreaChildren.push(
                { key: 'admin.1', label: <Link href="/user_management">Organizations</Link>, icon: <UsergroupAddOutlined /> },
                { key: 'admin.2', label: <Link href="/settings">Settings</Link>, icon: <SettingOutlined /> }
            );
        }

        // Only super_admin and org_admin can see "Sources", "Approvals" and "History" (hide from org_user)
        if (current_user.role_name === 'super_admin' || current_user.role_name === 'org_admin') {
            adminAreaChildren.push(
                { key: 'admin.3', label: <Link href="/framework_management">Sources</Link>, icon: <PaperClipOutlined /> },
                { key: 'admin.4', label: <Link href="/admin">Approvals</Link>, icon: <SafetyOutlined /> },
                { key: 'admin.5', label: <Link href="/history">History</Link>, icon: <HistoryOutlined /> }
            );
        }

        // Add the Admin Area parent menu if user has access to any admin features
        if (adminAreaChildren.length > 0) {
            items.push({
                key: 'admin',
                label: 'Admin Area',
                icon: <SecurityScanOutlined />,
                children: adminAreaChildren,
            });
        }
    }

    // Add Scanners parent menu with scanner tools as children
    const scannerChildren: MenuItem[] = [
        { key: 'scanner.1', label: <Link href="/zap">Web App Scanner</Link>, icon: <LayoutOutlined />},
        { key: 'scanner.2', label: <Link href="/nmap">Network Scanner</Link>, icon: <WifiOutlined />},
        { key: 'scanner.3', label: <Link href="/semgrep">Code Analysis</Link>, icon: <CodeSandboxOutlined />},
        { key: 'scanner.4', label: <Link href="/osv">Dependency Analysis</Link>, icon: <CompressOutlined />},
    ];

    items.push({
        key: 'scanners',
        label: 'Scanners',
        icon: <RadarChartOutlined />,
        children: scannerChildren,
    });

    return items;
};
