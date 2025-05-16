import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, notification, Select, SelectProps, Space} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import {useEffect, useState} from "react";
import useUserStore from "../store/useUserStore.ts";


const UserManagementPage = () => {

    const {createOrUpdateOrganisation, fetchOrganisations, organisations, fetchUsers, error, users} = useUserStore();

    const [api, contextHolder] = notification.useNotification();
    const [orgName, setOrgName] = useState<string>('');
    const [orgDomain, setOrgDomain] = useState<string>('');
    const [logoImage, setLogoImage] = useState<string | undefined>(undefined);


    // State Declarations
    const [newFrameworkName, setNewFrameworkName] = useState<string>('');
    const [orgSelectedId, setOrgSelectedId] = useState<string>('');
    const [userSelectedId, setUserSelectedId] = useState<string>('');
    const [userEmail, setUserEmail] = useState<string>('');
    const [userRole, setUserRole] = useState<string>('');

    useEffect(() => {
        fetchOrganisations();
        fetchUsers();
    }, []);

    //====Constants
    const optionsOrg = organisations.map(org => ({
        value: org.id,
        label: org.name,
    }));

    const optionsUser = users.map(user => ({
        value: user.id,
        label: user.email,
    }))

    //Component Functions
    const filterOption: SelectProps['filterOption'] = (input, option) =>
        (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());

    const handleOrgChange = (value: string) => {
        setOrgSelectedId(value);
        console.log(organisations);
        setOrgName(organisations.find(org => org.id === value)?.name ?? '');
        setOrgDomain(organisations.find(org => org.id === value)?.domain ?? '');
        setLogoImage(organisations.find(org => org.id === value)?.logo ?? '');
    };

    const handleUserChange = (value: string) => {
        setUserSelectedId(value);
        setUserEmail(users.find(user => user.id === value)?.email ?? '');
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

    const clearOrg = () => {
        setOrgSelectedId('');
        setOrgName('');
        setOrgDomain('');
        setLogoImage(undefined);
    }

    const clearUser = () => {
        setUserSelectedId('');
        setUserEmail('');
        setUserRole('');
    }

    return (
        <div>
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className="page-content">
                    <h1 className="framework-title">Manage Organisations</h1>
                    <div className="framework-controls">
                        <Select showSearch style={{ width: '25%', height: '40px' }} placeholder="Organisation Name" onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}/>
                        <button className="add-button" onClick={clearOrg}>Clear Org</button>
                        <button className="delete-button" onClick={()=>console.log('')}>Delete Org</button>
                    </div>
                    <div className="framework-controls">
                        <input type="text" className="framework-input" placeholder="organisation name" value={orgName} onChange={(e) => setOrgName(e.target.value)}/>
                        <input type="text" className="framework-input" placeholder="organisation domain" value={orgDomain} onChange={(e) => setOrgDomain(e.target.value)}/>
                        <img src={logoImage} alt="Org Logo" style={{width: '100px', height: '100px', border: '1px solid black'}}/>
                        <label className={'assessment-button-file-upload'} >Upload Logo<input type="file" accept="image/*" onChange={handleLogoUpload} style={{display: 'none'}}/></label>
                        <button className="add-button" onClick={()=>handleAddNewOrg(null)}>Add New Organisation</button>
                        <button className="add-button" onClick={()=>handleUpdateOrg(orgSelectedId)}>Update Org</button>
                    </div>
                    <h1 className="framework-title" style={{marginTop:'4rem'}}>Manage Users</h1>
                    <div className="framework-controls">
                        <Select showSearch style={{ width: '25%', height: '40px' }} placeholder="email" onChange={handleUserChange} options={optionsUser} filterOption={filterOption} value={userSelectedId || undefined}/>
                        <button className="add-button" onClick={clearUser}>Clear User</button>
                        <button className="delete-button" onClick={()=>console.log('')}>Delete User</button>
                    </div>
                    <div className="framework-controls">
                        <input type="text" className="framework-input" placeholder="email" value={userEmail} onChange={(e) => console.log(e.target.value)}/>
                        <input type="password" className="framework-input" placeholder="password" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                        <Select showSearch style={{ width: '25%', height: '40px' }} placeholder="role" onChange={()=>console.log('')} options={optionsOrg} optionRender={(option) => (<Space>{option.data.label}</Space>)}/>
                        <button className="add-button" onClick={()=>console.log('')}>Add New User</button>
                        <button className="add-button" onClick={()=>console.log('')}>Update User</button>

                    </div>
                </div>

            </div>
        </div>
    );
};

export default UserManagementPage;
