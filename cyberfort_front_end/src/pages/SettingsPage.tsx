// src/pages/SettingsPage.tsx
import { useEffect, useState } from "react";
import HeaderBar from "../components/HeaderBar.tsx";
import { MenuProps, Select, notification } from 'antd';
import { Menu } from 'antd';
import { MenuItems } from "../constants/menuItems.tsx";
import { useLocation } from 'wouter';
import useUserStore from "../store/useUserStore.ts";
import useFrameworksStore from "../store/useFrameworksStore.ts";
import InfoTitle from "../components/InfoTitle.tsx";
import { SettingsInfo, CloneFrameworksInfo } from "../constants/infoContent.tsx";

const SettingsPage = () => {
    const [, setLocation] = useLocation();
    const { current_user, organisations, fetchOrganisations } = useUserStore();
    const { clonableFrameworks, fetchClonableFrameworks, cloneFrameworks } = useFrameworksStore();
    
    // State for framework cloning
    const [selectedClonableFrameworkIds, setSelectedClonableFrameworkIds] = useState<string[]>([]);
    const [selectedOrganizationId, setSelectedOrganizationId] = useState<string>('');
    const [customFrameworkName, setCustomFrameworkName] = useState<string>('');
    const [api, contextHolder] = notification.useNotification();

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