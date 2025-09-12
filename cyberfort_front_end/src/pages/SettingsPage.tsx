// src/pages/SettingsPage.tsx
import { useEffect, useState } from "react";
import HeaderBar from "../components/HeaderBar.tsx";
import { MenuProps, Select, notification, Input, Button, Form, Checkbox } from 'antd';
import { Menu } from 'antd';
import { MenuItems } from "../constants/menuItems.tsx";
import { useLocation } from 'wouter';
import useUserStore from "../store/useUserStore.ts";
import useFrameworksStore from "../store/useFrameworksStore.ts";
import InfoTitle from "../components/InfoTitle.tsx";
import { SettingsInfo, CloneFrameworksInfo } from "../constants/infoContent.tsx";
import { cyberfort_back_end_rest_api } from "../constants/urls.ts";

const SettingsPage = () => {
    const [, setLocation] = useLocation();
    const { current_user, organisations, fetchOrganisations } = useUserStore();
    const { clonableFrameworks, fetchClonableFrameworks, cloneFrameworks } = useFrameworksStore();
    
    // State for framework cloning
    const [selectedClonableFrameworkIds, setSelectedClonableFrameworkIds] = useState<string[]>([]);
    const [selectedOrganizationId, setSelectedOrganizationId] = useState<string>('');
    const [customFrameworkName, setCustomFrameworkName] = useState<string>('');
    const [api, contextHolder] = notification.useNotification();

    // State for SMTP configuration
    const [smtpForm] = Form.useForm();
    const [emailTestForm] = Form.useForm();
    const [isTestingEmail, setIsTestingEmail] = useState<boolean>(false);
    const [isSavingSmtp, setIsSavingSmtp] = useState<boolean>(false);

    useEffect(() => {
        // Redirect non-superadmin users
        if (current_user && current_user.role_name !== 'super_admin') {
            setLocation('/home');
        }
        
        // Fetch data for super admin
        if (current_user && current_user.role_name === 'super_admin') {
            fetchClonableFrameworks();
            fetchOrganisations();
        }
    }, [current_user, setLocation, fetchClonableFrameworks, fetchOrganisations]);

    const onClick: MenuProps['onClick'] = (e) => {
        console.log('click ', e);
    };

    // Helper functions for framework cloning
    const handleClonableFrameworkChange = (value: string[]) => {
        setSelectedClonableFrameworkIds(value);
    };

    const handleOrganizationChange = (value: string) => {
        setSelectedOrganizationId(value);
    };

    const handleCustomFrameworkNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCustomFrameworkName(e.target.value);
    };

    const handleCloneFrameworks = async () => {
        if (selectedClonableFrameworkIds.length === 0) {
            api.error({
                message: 'No Frameworks Selected',
                description: 'Please select at least one framework to clone!',
                duration: 4,
            });
            return;
        }

        if (!selectedOrganizationId) {
            api.error({
                message: 'No Organization Selected',
                description: 'Please select a target organization to clone frameworks to!',
                duration: 4,
            });
            return;
        }

        const success = await cloneFrameworks(selectedClonableFrameworkIds, customFrameworkName, selectedOrganizationId);
        if (success) {
            api.success({
                message: 'Frameworks Cloned Successfully',
                description: `Selected frameworks have been cloned to the target organization with their questions and objectives.`,
                duration: 4,
            });
            setSelectedClonableFrameworkIds([]);
            setSelectedOrganizationId('');
            setCustomFrameworkName('');
            // Refresh clonable frameworks list
            fetchClonableFrameworks();
        } else {
            api.error({
                message: 'Framework Cloning Failed',
                description: 'Failed to clone the selected frameworks. Please try again.',
                duration: 4,
            });
        }
    };

    // SMTP Configuration handlers
    const handleSaveSmtpConfig = async (values: any) => {
        setIsSavingSmtp(true);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/settings/smtp-config`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(values),
            });

            if (response.ok) {
                api.success({
                    message: 'SMTP Configuration Saved',
                    description: 'SMTP settings have been saved successfully.',
                    duration: 4,
                });
            } else {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to save SMTP configuration');
            }
        } catch (error) {
            api.error({
                message: 'SMTP Configuration Failed',
                description: error instanceof Error ? error.message : 'Failed to save SMTP settings. Please try again.',
                duration: 4,
            });
        } finally {
            setIsSavingSmtp(false);
        }
    };

    const handleTestEmail = async (values: any) => {
        setIsTestingEmail(true);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/settings/test-email`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(values),
            });

            if (response.ok) {
                api.success({
                    message: 'Test Email Sent',
                    description: `Test email sent successfully to ${values.recipient_email}.`,
                    duration: 4,
                });
                emailTestForm.resetFields();
            } else {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to send test email');
            }
        } catch (error) {
            api.error({
                message: 'Test Email Failed',
                description: error instanceof Error ? error.message : 'Failed to send test email. Please check SMTP configuration.',
                duration: 4,
            });
        } finally {
            setIsTestingEmail(false);
        }
    };

    // Options for dropdowns
    const clonableFrameworkOptions = clonableFrameworks.map(framework => ({
        value: framework.id,
        label: framework.name,
    }));

    const organizationOptions = organisations.map(org => ({
        value: org.id,
        label: org.name,
    }));

    // Don't render anything if user is not super_admin
    if (!current_user || current_user.role_name !== 'super_admin') {
        return null;
    }

    return (
        <div>
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu onClick={onClick} style={{ width: 256 }} defaultSelectedKeys={['4.1']} defaultOpenKeys={['4.1']} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <InfoTitle 
                        title="Settings" 
                        infoContent={SettingsInfo}
                        className="page-title"
                    />
                    
                    <div style={{ marginBottom: '2rem' }}>
                        <p>System configuration and administrative settings available to super administrators.</p>
                    </div>

                    {/* Clone Frameworks Section */}
                    <div style={{ marginBottom: '3rem' }}>
                        <InfoTitle 
                            title="Clone Frameworks from Other Organizations" 
                            infoContent={CloneFrameworksInfo}
                            className="framework-title"
                            style={{ marginBottom: '1rem' }}
                        />
                        <div className="framework-controls" style={{ marginBottom: '1rem' }}>
                            <Select 
                                mode="multiple" 
                                className="framework-dropdown" 
                                placeholder="Select frameworks to clone" 
                                onChange={handleClonableFrameworkChange} 
                                options={clonableFrameworkOptions} 
                                value={selectedClonableFrameworkIds}
                                showSearch
                                filterOption={(input, option) =>
                                    (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())
                                }
                                style={{ minWidth: '300px', marginRight: '10px' }}
                            />
                            <Select 
                                className="framework-dropdown" 
                                placeholder="Select target organization" 
                                onChange={handleOrganizationChange} 
                                options={organizationOptions} 
                                value={selectedOrganizationId || undefined}
                                showSearch
                                filterOption={(input, option) =>
                                    (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())
                                }
                                style={{ minWidth: '250px', marginRight: '10px' }}
                            />
                        </div>
                        <div className="framework-controls">
                            <input 
                                type="text" 
                                className="framework-input"
                                placeholder="Custom framework name (optional)" 
                                value={customFrameworkName} 
                                onChange={handleCustomFrameworkNameChange}
                                style={{ marginRight: '10px' }}
                            />
                            <button 
                                className="add-button" 
                                onClick={handleCloneFrameworks}
                            >
                                Clone Selected Frameworks
                            </button>
                        </div>
                        <div style={{ marginTop: '1rem', color: 'gray', fontSize: '14px' }}>
                            <p>• Select one or more frameworks from any organization</p>
                            <p>• Choose the target organization where frameworks should be cloned</p>
                            <p>• Optionally provide a custom name for single framework cloning or name prefix for multiple frameworks</p>
                            <p>• All questions and objectives will be included in the cloned frameworks</p>
                        </div>
                    </div>

                    {/* SMTP Configuration Section */}
                    <div style={{ marginBottom: '3rem' }}>
                        <InfoTitle 
                            title="SMTP Email Configuration" 
                            infoContent="Configure SMTP settings for sending email notifications and test email functionality."
                            className="smtp-title"
                            style={{ marginBottom: '1rem' }}
                        />
                        
                        <Form
                            form={smtpForm}
                            layout="vertical"
                            onFinish={handleSaveSmtpConfig}
                            style={{ maxWidth: '600px', marginBottom: '2rem' }}
                        >
                            <Form.Item
                                label="SMTP Server Host"
                                name="smtp_server"
                                rules={[{ required: true, message: 'Please enter SMTP server host' }]}
                            >
                                <Input placeholder="smtp.gmail.com" />
                            </Form.Item>

                            <Form.Item
                                label="SMTP Port"
                                name="smtp_port"
                                rules={[{ required: true, message: 'Please enter SMTP port' }]}
                            >
                                <Input placeholder="587" type="number" />
                            </Form.Item>

                            <Form.Item
                                label="Username"
                                name="username"
                                rules={[{ required: true, message: 'Please enter username' }]}
                            >
                                <Input placeholder="your-email@example.com" />
                            </Form.Item>

                            <Form.Item
                                label="Password"
                                name="password"
                                rules={[{ required: true, message: 'Please enter password' }]}
                            >
                                <Input.Password placeholder="Your app password" />
                            </Form.Item>

                            <Form.Item
                                label="Use TLS"
                                name="use_tls"
                                valuePropName="checked"
                                initialValue={true}
                            >
                                <Checkbox>Enable TLS/SSL encryption</Checkbox>
                            </Form.Item>

                            <Form.Item>
                                <Button 
                                    type="primary" 
                                    htmlType="submit" 
                                    loading={isSavingSmtp}
                                    style={{ marginRight: '10px' }}
                                >
                                    Save SMTP Configuration
                                </Button>
                            </Form.Item>
                        </Form>

                        {/* Email Test Section */}
                        <div style={{ marginTop: '2rem', padding: '20px', border: '1px solid #d9d9d9', borderRadius: '6px', backgroundColor: '#fafafa' }}>
                            <h4>Test Email Configuration</h4>
                            <p style={{ marginBottom: '1rem', color: '#666' }}>
                                Send a test email to verify your SMTP configuration is working correctly.
                            </p>
                            
                            <Form
                                form={emailTestForm}
                                layout="inline"
                                onFinish={handleTestEmail}
                            >
                                <Form.Item
                                    name="recipient_email"
                                    rules={[
                                        { required: true, message: 'Please enter recipient email' },
                                        { type: 'email', message: 'Please enter a valid email address' }
                                    ]}
                                    style={{ width: '300px' }}
                                >
                                    <Input placeholder="recipient@example.com" />
                                </Form.Item>

                                <Form.Item>
                                    <Button 
                                        type="primary" 
                                        htmlType="submit" 
                                        loading={isTestingEmail}
                                    >
                                        Send Test Email
                                    </Button>
                                </Form.Item>
                            </Form>
                        </div>
                    </div>

                    {/* Future Settings Sections */}
                    <div>
                        <h4>Additional Settings</h4>
                        <p style={{ color: 'grey' }}>More system settings will be available here in future updates.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;