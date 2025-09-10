import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, notification, Select, SelectProps} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import {useEffect, useState} from "react";
import useUserStore from "../store/useUserStore.ts";
import { useLocation } from 'wouter';
import InfoTitle from "../components/InfoTitle.tsx";
import { ManageOrganisationsInfo, ManageUsersInfo } from "../constants/infoContent.tsx";


const UserManagementPage = () => {
    const [, setLocation] = useLocation();
    const {createOrUpdateOrganisation, fetchOrganisations, organisations, error, users, roles, fetchRoles, fetchOrganisationUsers, createUser, updateUser, deleteUser, deleteOrganisation, current_user} = useUserStore();

    const [api, contextHolder] = notification.useNotification();
    const [orgName, setOrgName] = useState<string>('');
    const [orgDomain, setOrgDomain] = useState<string>('');
    const [logoImage, setLogoImage] = useState<string | undefined>(undefined);


    // State Declarations
    const [orgSelectedId, setOrgSelectedId] = useState<string>('');
    const [userSelectedId, setUserSelectedId] = useState<string>('');
    const [userEmail, setUserEmail] = useState<string>('');
    const [userPassword, setUserPassword] = useState<string>('');
    const [roleSelectedId, setRoleSelectedId] = useState<string>('');
    const [, setUserRole] = useState<string>('');
    const [elementIsDisabled, setElementIsDisabled] = useState<boolean>(true);
    const [deleteOrgDisabled, setDeleteOrgDisabled] = useState<boolean>(true);
    const [deleteUserDisabled, setDeleteUserDisabled] = useState<boolean>(true);

    useEffect(() => {
        // Check if user is super_admin, if not redirect to home
        if (current_user && current_user.role_name !== 'super_admin') {
            setLocation('/home');
            return;
        }
        if (current_user && current_user.role_name === 'super_admin') {
            fetchOrganisations();
            fetchRoles();
        }
    }, [current_user]);

    useEffect(() => {
        if(!orgSelectedId) {
            setElementIsDisabled(true);
        } else {
            setElementIsDisabled(false);
        }
    }, [orgSelectedId]);

    useEffect(() => {
        // Check if delete org button should be enabled
        const canDeleteOrg = () => {
            // Rule 1: User must be from "Clone Systems" organization
            if (!current_user || current_user.organisation_name !== 'Clone Systems') {
                return false;
            }
            
            // Rule 2: Must have an organization selected
            if (!orgSelectedId) {
                return false;
            }
            
            // Rule 3: Cannot delete own organization
            if (orgSelectedId === current_user.organisation_id) {
                return false;
            }
            
            // Rule 4: Cannot delete if it's the last organization
            if (organisations.length <= 1) {
                return false;
            }
            
            return true;
        };

        setDeleteOrgDisabled(!canDeleteOrg());
    }, [orgSelectedId, current_user, organisations]);

    useEffect(() => {
        // Check if delete user button should be enabled
        const canDeleteUser = () => {
            // Rule 1: Must have a user selected
            if (!userSelectedId) {
                return false;
            }
            
            // Rule 2: Cannot delete yourself
            if (userSelectedId === current_user?.id) {
                return false;
            }
            
            return true;
        };

        setDeleteUserDisabled(!canDeleteUser());
    }, [userSelectedId, current_user]);

    // Don't render the page if user is not super_admin
    if (!current_user || current_user.role_name !== 'super_admin') {
        return <div>Access Denied. Only super admins can access this page.</div>;
    }

    //====Constants
    const optionsOrg = organisations.map(org => ({
        value: org.id,
        label: org.name,
    }));

    const optionsUser = users.map(user => ({
        value: user.id,
        label: user.email,
    }));

    const optionsRole = roles.map(role => ({
        value: role.id,
        label: role.role_name,
    }));

    //Component Functions
    const filterOption: SelectProps['filterOption'] = (input, option) =>
        (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());

    const handleOrgChange = async (value: string) => {
        setOrgSelectedId(value);
        console.log(organisations);
        setOrgName(organisations.find(org => org.id === value)?.name ?? '');
        setOrgDomain(organisations.find(org => org.id === value)?.domain ?? '');
        setLogoImage(organisations.find(org => org.id === value)?.logo ?? '');
        clearUser(); // Clear all user fields when organization changes
        const success = await fetchOrganisationUsers(value);
        console.log('users: ', users);
        if(!success){
            api.error({message: 'fetch organisation users failed!', description: error, duration: 4,});
        }
    };

    const handleUserChange = (value: string) => {
        setUserSelectedId(value);
        setUserEmail(users.find(user => user.id === value)?.email ?? '');
        setRoleSelectedId(users.find(user => user.id === value)?.role_id ?? '');
        setUserRole(users.find(user => user.id === value)?.role_name ?? '');
    }

    const handleRoleChange = (value: string) => {
        setRoleSelectedId(value);
        setUserRole(roles.find(role => role.id === value)?.role_name ?? '');
    }

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    //this converts logo image to base64 string
                    setLogoImage(event.target.result.toString());
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUpdateOrg = async (orgId: string) => {
        if(!orgId){
            api.error({message: 'No Organisation Selected', description: 'Choose an Organisation to update!', duration: 4,});
            return;
        }
        handleAddNewOrg(orgId);
    }

    const handleAddNewOrg = async (orgId: string | null) => {
        if(!orgName || orgName.trim() === '' || !orgDomain || orgDomain.trim() === '' || !logoImage || logoImage.trim() === '') {
            api.error({message: 'Fill Organisation Fields.', description: 'Org Name, Domain, Logo cannot be empty!', duration: 4,});
            return;
        }

        //api call
        const success = await createOrUpdateOrganisation(orgName, orgDomain, logoImage, orgId);

        if (success) {
            api.success({message: 'Organisation Creation Success', description: 'Organisation created/updated.', duration: 4,});
        } else {
            api.error({message: 'Organisation Creation Failed', description: error, duration: 4,});
        }

        // Clear the input fields
        setOrgName('');
        setOrgDomain('');
        setLogoImage(undefined);
    }

    const handleAddUser = async () => {
        if(!userEmail || userEmail.trim() === '' || !userPassword || userPassword.trim() === '' || !roleSelectedId || roleSelectedId.trim() === '' || !orgSelectedId || orgSelectedId.trim() === '') {
            api.error({message: 'Fill User Fields.', description: 'Email, Password, Role cannot be empty!', duration: 4,});
            return;
        }

        console.log('userSelectedId: ', userSelectedId);

        if(userSelectedId) {
            api.error({message: 'There is a user selected.', description: 'Only update action allowed on existing user!', duration: 4,});
            return;
        }

        const success = await createUser(userEmail, userPassword, roleSelectedId, orgSelectedId); //create user
        if (success) {
            api.success({message: 'User Creation Success', description: 'User created.', duration: 4,});
        } else {
            api.error({message: 'User Creation Failed', description: error, duration: 4,});
        }
        clearUser()

    }

    const handleUpdateUser = async () => {
        if(!userSelectedId || userSelectedId.trim() === ''){
            api.error({message: 'No User selected.', description: 'You must select an existing user to update!', duration: 4,});
            return;
        }
        console.log('userSelectedId: ', userSelectedId);
        const success = await updateUser(userEmail, userPassword, roleSelectedId, userSelectedId);
        if (success) {
            api.success({message: 'Success', description: 'User updated.', duration: 4,});
        } else {
            api.error({message: 'Fail to update user', description: error, duration: 4,});
        }
        clearUser()

    }

    const clearOrg = () => {
        setOrgSelectedId('');
        setOrgName('');
        setOrgDomain('');
        setLogoImage(undefined);
        clearUser();
    }

    const clearUser = () => {
        setUserSelectedId('');
        setUserEmail('');
        setRoleSelectedId('');
        setUserRole('');
        setUserPassword('');
    }

    const handleDeleteUser = async () => {
        // Validation checks
        if (!userSelectedId || userSelectedId.trim() === '') {
            api.error({message: 'No User selected.', description: 'You must select a user to delete!', duration: 4,});
            return;
        }

        if (userSelectedId === current_user?.id) {
            api.error({message: 'Cannot Delete Yourself', description: 'You cannot delete your own user account!', duration: 4,});
            return;
        }

        // Show confirmation dialog
        const userToDelete = users.find(user => user.id === userSelectedId);
        if (!window.confirm(`Are you sure you want to delete user "${userToDelete?.email}"? This will also delete all their assessments and answers. This action cannot be undone.`)) {
            return;
        }

        const success = await deleteUser(userSelectedId);
        if (success) {
            api.success({message: 'User Deleted', description: 'User and all associated data deleted successfully.', duration: 4,});
            clearUser(); // Clear the form after successful deletion
        } else {
            api.error({message: 'Delete User Failed', description: error, duration: 4,});
        }
    }

    const handleDeleteOrg = async () => {
        // Validation checks
        if (!orgSelectedId || orgSelectedId.trim() === '') {
            api.error({message: 'No Organisation selected.', description: 'You must select an organisation to delete!', duration: 4,});
            return;
        }

        if (!current_user || current_user.organisation_name !== 'Clone Systems') {
            api.error({message: 'Access Denied', description: 'Only users from Clone Systems organisation can delete organisations!', duration: 4,});
            return;
        }

        if (orgSelectedId === current_user.organisation_id) {
            api.error({message: 'Cannot Delete Own Organisation', description: 'You cannot delete your own organisation!', duration: 4,});
            return;
        }

        if (organisations.length <= 1) {
            api.error({message: 'Cannot Delete Last Organisation', description: 'Cannot delete the last organisation in the system!', duration: 4,});
            return;
        }

        // Show confirmation dialog
        const orgToDelete = organisations.find(org => org.id === orgSelectedId);
        if (!window.confirm(`Are you sure you want to delete organisation "${orgToDelete?.name}"? This will permanently delete:\n\n• All users in this organisation\n• All assessments and answers by these users\n• All frameworks, chapters, and objectives\n• All associated data\n\nThis action cannot be undone.`)) {
            return;
        }

        const success = await deleteOrganisation(orgSelectedId);
        if (success) {
            api.success({message: 'Organisation Deleted', description: 'Organisation and all associated data deleted successfully.', duration: 4,});
            clearOrg(); // Clear the form after successful deletion
        } else {
            api.error({message: 'Delete Organisation Failed', description: error, duration: 4,});
        }
    }

    return (
        <div>
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className="page-content">
                    <InfoTitle 
                        title="Manage Organisations" 
                        infoContent={ManageOrganisationsInfo}
                        className="framework-title"
                    />
                    <div className="framework-controls">
                        <Select showSearch style={{ width: '25%', height: '40px' }} placeholder="Organisation Name" onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}/>
                        <button className="add-button" onClick={clearOrg}>Clear Org</button>
                        <button className="delete-button" onClick={handleDeleteOrg} disabled={deleteOrgDisabled}>Delete Org</button>
                    </div>
                    <div className="framework-controls">
                        <input type="text" className="framework-input" placeholder="organisation name" value={orgName} onChange={(e) => setOrgName(e.target.value)}/>
                        <input type="text" className="framework-input" placeholder="organisation domain" value={orgDomain} onChange={(e) => setOrgDomain(e.target.value)}/>
                        <div className="org-logo-container">
                            {logoImage ? (
                                <img 
                                    src={logoImage} 
                                    alt="Organization Logo" 
                                    className="org-logo-image"
                                    onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                        e.currentTarget.nextElementSibling!.style.display = 'flex';
                                    }}
                                />
                            ) : null}
                            <div className="org-logo-placeholder" style={{display: logoImage ? 'none' : 'flex'}}>
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
                                    <circle cx="12" cy="13" r="3"/>
                                </svg>
                                <span>No Logo</span>
                            </div>
                        </div>
                        <label className={'assessment-button-file-upload'} >Upload Logo<input type="file" accept="image/*" onChange={handleLogoUpload} style={{display: 'none'}}/></label>
                        <button className="add-button" onClick={()=>handleAddNewOrg(null)}>Add New Organisation</button>
                        <button className="add-button" onClick={()=>handleUpdateOrg(orgSelectedId)}>Update Org</button>
                    </div>
                    <InfoTitle 
                        title="Manage Users" 
                        infoContent={ManageUsersInfo}
                        className="framework-title"
                        style={{marginTop:'4rem'}}
                    />
                    <div className="framework-controls">
                        <Select showSearch style={{ width: '25%', height: '40px' }} placeholder="email" onChange={handleUserChange} options={optionsUser} filterOption={filterOption} value={userSelectedId || undefined} disabled={elementIsDisabled}/>
                        <button className="add-button" onClick={clearUser}>Clear User</button>
                        <button className="delete-button" onClick={handleDeleteUser} disabled={deleteUserDisabled}>Delete User</button>
                    </div>
                    <div className="framework-controls">
                        <input type="text" className="framework-input" placeholder="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} disabled={elementIsDisabled}/>
                        <input type="password" className="framework-input" placeholder="password" value={userPassword} onChange={(e) => setUserPassword(e.target.value)} disabled={elementIsDisabled}/>
                        <Select showSearch style={{ width: '25%', height: '40px' }} placeholder="role" onChange={handleRoleChange} options={optionsRole} filterOption={filterOption} value={roleSelectedId || undefined} disabled={elementIsDisabled}/>
                        <button className="add-button" onClick={handleAddUser}>Add New User</button>
                        <button className="add-button" onClick={handleUpdateUser}>Update User</button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default UserManagementPage;
