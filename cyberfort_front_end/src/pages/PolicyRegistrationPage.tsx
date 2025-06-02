import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, Table} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import {columns, data, DataType, onChange} from "../data/homeAssessmentHistoryData.ts";


const PolicyRegistrationPage = () => {

    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <div style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                        <h1 className="framework-title">Policies</h1>
                        <Table <DataType>
                            columns={columns}
                            dataSource={data}
                            onChange={onChange}
                            showSorterTooltip={{ target: 'sorter-icon' }}
                            style={{marginTop:'1rem'}}
                            onRow={(record) => {return { onClick: () => {console.log(record);}, style: { cursor: 'pointer'} }; }}
                        />
                    </div>
                    <h3 className={'page-title'}>Policy Registration</h3>
                    <div className={'flex-row-wrap-space'} style={{marginTop:'1rem'}}>
                        <div className={'left_area'}>
                            <div>
                                {/*<input type="text" className="framework-input" placeholder="Policy Title" /> /!*value={orgName} onChange={(e) => setOrgName(e.target.value)}*!/*/}
                                <Select showSearch style={{ width: '22%', height: '41px' }} placeholder="Status" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                                <Select mode="multiple" style={{ width: '22%', height: '41px', position:'relative', top:'1px' }} placeholder="Framework(s)" /> {/*onChange={handleFrameworkChange} options={options} value={frameworkSelectedIds}*/}
                                <Select mode="multiple" style={{ width: '22%', height: '41px', position:'relative', top:'1px' }} placeholder="Objective(s)" /> {/*onChange={handleFrameworkChange} options={options} value={frameworkSelectedIds}*/}
                                <button className="add-button" onClick={()=>console.log('')}>Clear</button>
                                <button className="delete-button" style={{marginLeft:'5px'}} onClick={()=>console.log('')}>Delete</button>
                                <button className="add-button" style={{marginLeft:'5px'}} onClick={()=>console.log('')}>Save</button>
                            </div>
                            <div>
                                <div style={{marginTop: '3rem'}}>
                                    <label htmlFor="objectiveTitle" className={'styled-label'}>Title</label>
                                    <input id="objectiveTitle" type="text" className="framework-input" style={{width: '80%', minWidth: '450px', maxWidth: '800px'}}/>
                                </div>
                                <div style={{marginTop: '2rem'}}>
                                    <label htmlFor="ruleBody" className={'styled-label'}>Body</label>
                                    <textarea id="ruleBody" className="framework-input" style={{width: '80%', minWidth: '450px', maxWidth: '800px', height: '300px', padding:'10px'}}/>
                                </div>
                            </div>

                        </div>
                        <div className={'right_area'}>
                            <h3 className={'page-title'} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                Parameters
                                <button className="add-button" onClick={()=>console.log('')}>Save</button>
                            </h3>
                            <div className='param-input-parent'>
                                <input type="text" className="param-input" placeholder="p_company_name" /> {/*value={orgName} onChange={(e) => setOrgName(e.target.value)}*/}
                                <input type="text" className="param-input" placeholder="p_company_domain" /> {/*value={orgName} onChange={(e) => setOrgName(e.target.value)}*/}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PolicyRegistrationPage;
