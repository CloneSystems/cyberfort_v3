// src/constants/menuItems.tsx
import {
    AuditOutlined, CompassOutlined,
    EditOutlined,
    HomeOutlined,
    LockOutlined, PaperClipOutlined,
    SettingOutlined, SnippetsOutlined, UsergroupAddOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import useAuthStore from '../store/useAuthStore';
import {Link} from "wouter"; // Update this path as needed

export type MenuItem = Required<MenuProps>['items'][number];

export const MenuItems = () => {
    const { isAuthenticated } = useAuthStore();

    const items: MenuItem[] = [

        { key: '1.1', label: <Link href="/home">Dashboard</Link>, icon: <HomeOutlined />},
        { key: '1.2', label: <Link href="/assessment">New Assessment</Link>, icon: <EditOutlined />},
        { key: '1.3', label: <Link href="/self_evaluation">Self Evaluation</Link>, icon: <SnippetsOutlined />},
        {key: '4.0', label: <Link href="/policy_registration">Policy Registration</Link>, icon: <AuditOutlined />,},
        {key: '5.0', label: <Link href="/risk_assessment">Risk Assessment</Link>, icon: <CompassOutlined />,},
        {key: '6.0', label: <Link href="/update_password">Update Password</Link>, icon: <LockOutlined />,},
        {key: '2.0', label: 'Scanning Tools', icon: <SettingOutlined />,
            children: [
                {key: '2.1', label: 'Vulnerability Scan',
                    children: [
                        { key: '2.1.1', label: 'Zap Proxy' },
                        { key: '2.1.2', label: 'Nmap' },
                    ],
                },
                {key: '2.2', label: 'Code Analysis',
                    children: [
                        { key: '2.2.1', label: 'Semgrep' },
                        { key: '2.2.2', label: 'Osv Scanner' },
                    ],
                },
                {key: '2.3', label: 'AI Assistant',},
            ],
        },
    ];

    if (isAuthenticated) {
        items.push(
            { key: '3.1', label: <Link href="/user_management">Manage Users & Orgs</Link>, icon: <UsergroupAddOutlined /> },
            { key: '3.2', label: <Link href="/framework_management">Manage Frameworks</Link>, icon: <PaperClipOutlined /> },
        );
    }

    return items;
};
