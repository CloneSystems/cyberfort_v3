import HeaderBar from "../components/HeaderBar.tsx";
import {Input, Menu, Select} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";


const UpdatePasswordPage = () => {
    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Update Password</h3>
                    {/*<iframe src="http://localhost:5173" width="1920px" height="1080px" frameborder="0"></iframe>*/}
                    <div>
                        <h4>superadmin@clone-systems.com</h4>
                        <Input className='standard-input' placeholder="New Password" />
                        <button className="add-button">Update User</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UpdatePasswordPage;
