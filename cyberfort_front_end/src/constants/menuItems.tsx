// src/constants/menuItems.tsx
import { AppstoreOutlined, SettingOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import useAuthStore from '../store/useAuthStore';
import {Link} from "wouter"; // Update this path as needed

export type MenuItem = Required<MenuProps>['items'][number];

export const MenuItems = () => {
    const { isAuthenticated } = useAuthStore();

    const items: MenuItem[] = [
        {
            key: '1.0',
            label: 'Compliance Frameworks',
            icon: <AppstoreOutlined />,
            children: [
                { key: '1.1', label: <Link href="/home">Dashboard</Link>},
                { key: '1.2', label: <Link href="/assessment">New Assessment</Link>}
            ],
        },
        {
            key: '4.0',
            label: <Link href="/policy_registration">Policy Registration</Link>,
            icon: <AppstoreOutlined />,
        },
        {
            key: '5.0',
            label: <Link href="/risk_assessment">Risk Assessment</Link>,
            icon: <AppstoreOutlined />,
        },
        {
            key: '2.0',
            label: 'Scanning Tools',
            icon: <SettingOutlined />,
            children: [
                {
                    key: '2.1',
                    label: 'Vulnerability Scan',
                    children: [
                        { key: '2.1.1', label: 'Zap Proxy' },
                        { key: '2.1.2', label: 'Nmap' },
                    ],
                },
                {
                    key: '2.2',
                    label: 'Code Analysis',
                    children: [
                        { key: '2.2.1', label: 'Semgrep' },
                        { key: '2.2.2', label: 'Osv Scanner' },
                    ],
                },
                {
                    key: '2.3',
                    label: 'AI Assistant',
                },
            ],
        },
    ];

    // Only add Admin Panel if user is authenticated
    if (isAuthenticated) {
        items.push({
            key: '3.0',
            label: 'Admin Panel',
            icon: <AppstoreOutlined />,
            children: [
                { key: '3.1', label: <Link href="/user_management">Manage Users</Link> },
                { key: '3.2', label: <Link href="/framework_management">Manage Frameworks</Link> },
            ],
        });
    }

    return items;
};
