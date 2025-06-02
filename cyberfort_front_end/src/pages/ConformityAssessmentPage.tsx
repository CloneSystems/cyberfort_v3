import HeaderBar from "../components/HeaderBar.tsx";
import {Menu} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";


const ConformityAssessmentPage = () => {
    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Conformity Assessment</h3>
                    {/*<iframe src="http://localhost:5173" width="1920px" height="1080px" frameborder="0"></iframe>*/}

                </div>
            </div>
        </div>
);
};

export default ConformityAssessmentPage;
