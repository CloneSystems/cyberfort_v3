import HeaderBar from "../components/HeaderBar.tsx";
import {Menu} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";


const PolicyRegistrationPage = () => {
    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Policy Registration</h3>

                </div>
            </div>
        </div>
    );
};

export default PolicyRegistrationPage;
