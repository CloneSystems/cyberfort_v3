import {Menu, notification} from "antd";
import HeaderBar from "../components/HeaderBar.tsx";
import {MenuItems} from "../constants/menuItems.tsx";


const ZapPage = () => {

    // Initialize notification API
    const [api, contextHolder] = notification.useNotification();

    return (
        <div>
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Web App Scanner</h3>
                    {/*<iframe src="http://localhost:5173" width="1920px" height="1080px" frameborder="0"></iframe>*/}

                </div>
            </div>
        </div>
    );

};

export default ZapPage;
