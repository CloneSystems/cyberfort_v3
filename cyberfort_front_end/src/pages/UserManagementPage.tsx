import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, Space} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import {useState} from "react";


const UserManagementPage = () => {

    // State Declarations
    const [newFrameworkName, setNewFrameworkName] = useState<string>('');

    const options = [
        {
            value: 'ISO 27001',
            label: 'ISO 27001',
            id: 1
        },
        {
            value: 'CRA',
            label: 'CRA',
            id: 2
        },
        {
            value: 'GDPR',
            label: 'GDPR',
            id: 3
        },
    ];

    const handleChange = (value: string[]) => {
        // Create an array of just the IDs
        const selectedIds = value.map(val => {
            const option = options.find(option => option.value === val);
            return option?.id;
        }).filter(Boolean); // Remove any null values

        console.log("Selected option IDs:", selectedIds);
        return selectedIds;
    };


    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className="page-content">
                    <h1 className="framework-title">Manage Organisations</h1>
                    <div className="framework-controls">
                        <input type="text" className="framework-input" placeholder="organisation name" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                        <input type="password" className="framework-input" placeholder="organisation domain" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                        <img src="https://www.w3schools.com/howto/img_avatar.png" alt="Avatar" style={{width: '100px', height: '100px'}}/>
                        <label className={'assessment-button-file-upload'} >Attach Logo <input type="file" multiple onChange={(e) => {console.log(e.target.value)}} style={{display: 'none'}}/></label>
                        <button className="add-button" onClick={()=>console.log('')}>Add New Organisation</button>
                    </div>
                    <div className="framework-controls">
                        <Select mode="multiple" style={{ width: '25%', height: '40px' }} placeholder="organisation name" onChange={handleChange} options={options} optionRender={(option) => (<Space>{option.data.label}</Space>)}/>
                        <button className="delete-button" onClick={()=>console.log('')}>Delete Organisation</button>
                    </div>
                    <h1 className="framework-title" style={{marginTop:'4rem'}}>Manage Users</h1>
                    <div className="framework-controls">
                        <input type="text" className="framework-input" placeholder="email" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                        <input type="password" className="framework-input" placeholder="password" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                        <button className="add-button" onClick={()=>console.log('')}>Add New User</button>
                    </div>
                    <div className="framework-controls">
                        <Select mode="multiple" style={{ width: '25%', height: '40px' }} placeholder="email" onChange={handleChange} options={options} optionRender={(option) => (<Space>{option.data.label}</Space>)}/>
                        <input type="password" className="framework-input" placeholder="password" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                        <Select mode="multiple" style={{ width: '25%', height: '40px' }} placeholder="role" onChange={handleChange} options={options} optionRender={(option) => (<Space>{option.data.label}</Space>)}/>
                        <button className="add-button" onClick={()=>console.log('')}>Update User</button>
                        <button className="delete-button" onClick={()=>console.log('')}>Delete User</button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default UserManagementPage;
