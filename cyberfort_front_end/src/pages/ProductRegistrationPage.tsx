import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";


const ProductRegistrationPage = () => {
    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Product Registration</h3>
                    {/*<iframe src="http://localhost:5173" width="1920px" height="1080px" frameborder="0"></iframe>*/}
                    <div className='standard-item-row-container'>
                        <input type="text" className="standard-input" placeholder="Product Name" />
                        <input type="text" className="standard-input" placeholder="Product Version" />
                        <input type="text" className="standard-input" placeholder="Justification" />
                    </div>
                    <div className='standard-item-row-container'>
                        <Select showSearch className='standard-dropdown' placeholder="Status" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                        <Select showSearch className='standard-dropdown' placeholder="Economic Operator" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                        <Select showSearch className='standard-dropdown' placeholder="Type of Prodcut" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                        <Select mode="multiple" className='standard-dropdown' placeholder="Criticality" /> {/*onChange={handleFrameworkChange} options={options} value={frameworkSelectedIds}*/}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductRegistrationPage;
