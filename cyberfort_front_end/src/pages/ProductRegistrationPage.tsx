import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, Table} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import {columns, data, DataType, onChange} from "../data/homeAssessmentHistoryData.ts";


const ProductRegistrationPage = () => {

       const options = [
            {
                label: <span>Annex I - Class II</span>,
                title: 'manager',
                options: [
                    { label: <span>bullet A</span>, value: '1' },
                    { label: <span>bullet B</span>, value: '2' },
                        ]
            },
            {
                label: <span>Annex IV - Class I</span>,
                    title: 'engineer',
                options: [
                { label: <span>bullet C</span>, value: '3' },
                { label: <span>bullet D</span>, value: '4' },
                        ]
            }
        ];

    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <div style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                        <h1 className="framework-title">Products</h1>
                        <Table <DataType>
                            columns={columns}
                            dataSource={data}
                            onChange={onChange}
                            showSorterTooltip={{ target: 'sorter-icon' }}
                            style={{marginTop:'1rem'}}
                            onRow={(record) => {return { onClick: () => {console.log(record);}, style: { cursor: 'pointer'} }; }}
                        />
                    </div>
                    <h3 className={'page-title'}>Product Registration</h3>
                    {/*<iframe src="http://localhost:5173" width="1920px" height="1080px" frameborder="0"></iframe>*/}
                    <div className='standard-item-row-container'>
                        <input type="text" className="standard-input" placeholder="Product Name" />
                        <input type="text" className="standard-input" placeholder="Product Version" />
                        <input type="text" className="standard-input" placeholder="Justification" />
                        <input type="text" className="standard-input" placeholder="License" />
                        <input type="text" className="standard-input" placeholder="Description" />
                        <Select showSearch className='standard-dropdown' placeholder="Status" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                        <Select showSearch className='standard-dropdown' placeholder="Economic Operator" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                        <Select showSearch className='standard-dropdown' placeholder="Type of Prodcut" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                        <Select mode="multiple" className='standard-dropdown' placeholder="Criticality" options={options}/> {/*onChange={handleFrameworkChange}  value={frameworkSelectedIds}*/}
                    </div>
                    <div className='simple-item-row-container'>
                        <button className="add-button" onClick={()=>console.log('')}>Save</button>
                        <button className="add-button" style={{marginLeft:'5px'}} onClick={()=>console.log('')}>Clear</button>
                        <button className="delete-button" style={{marginLeft:'5px'}} onClick={()=>console.log('')}>Delete</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductRegistrationPage;
