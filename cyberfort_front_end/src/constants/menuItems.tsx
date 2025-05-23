// src/constants/menuItems.tsx
import {
    AuditOutlined, CheckCircleOutlined, CompassOutlined,
    EditOutlined,
    HomeOutlined,
    LockOutlined, PaperClipOutlined, ProductOutlined,
    SettingOutlined, SnippetsOutlined, UsergroupAddOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import useAuthStore from '../store/useAuthStore';
import {Link} from "wouter"; // Update this path as needed

export type MenuItem = Required<MenuProps>['items'][number];

export const MenuItems = () => {
    const { isAuthenticated } = useAuthStore();

    const items: MenuItem[] = [

        { key: '1.1.1', label: <Link href="/home">Dashboard</Link>, icon: <HomeOutlined />},
        { key: '1.1.2', label: <Link href="/add_product">Add Product</Link>, icon: <ProductOutlined />},
        { key: '1.2', label: <Link href="/assessment">New Assessment</Link>, icon: <EditOutlined />},
        { key: '1.3', label: <Link href="/self_evaluation">Self Evaluation</Link>, icon: <SnippetsOutlined />},
        {key: '4.0', label: <Link href="/rule_registration">Rule Registration</Link>, icon: <AuditOutlined />,},
        {key: '5.1', label: <Link href="/risk_assessment">Risk Assessment</Link>, icon: <CompassOutlined />,},
        {key: '5.2', label: <Link href="/compliance_checker">Compliance Checker</Link>, icon: <CheckCircleOutlined />,},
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
