import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";


const RuleRegistrationPage = () => {
    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Rule Registration</h3>
                    <div className={'flex-row-wrap-space'} style={{marginTop:'1rem'}}>
                        <div className={'left_area'}>
                            <div>
                                <Select showSearch style={{ width: '25%', height: '40px' }} placeholder="Rule Category" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                                <Select showSearch style={{ width: '25%', height: '40px' }} placeholder="Rule Title" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                                <button className="add-button" onClick={()=>console.log('')}>Clear Rule</button>
                                <button className="delete-button" style={{marginLeft:'5px'}} onClick={()=>console.log('')}>Delete Rule</button>
                                <button className="add-button" style={{marginLeft:'5px'}} onClick={()=>console.log('')}>Save Rule</button>
                            </div>
                            <div>
                                <div style={{marginTop: '3rem'}}>
                                    <label htmlFor="ruleTitle" className={'styled-label'}>Rule Title</label>
                                    <input id="ruleTitle" type="text" className="framework-input" style={{width: '80%', minWidth: '450px', maxWidth: '800px'}}/>
                                </div>
                                <div style={{marginTop: '2rem'}}>
                                    <label htmlFor="ruleBody" className={'styled-label'}>Rule Text Body</label>
                                    <textarea id="ruleBody" className="framework-input" style={{width: '80%', minWidth: '450px', maxWidth: '800px', height: '500px', padding:'10px'}}/>
                                </div>
                            </div>

                        </div>
                        <div className={'right_area'}>
                            <h3 className={'page-title'}>Parameters</h3>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RuleRegistrationPage;
