import HeaderBar from "../components/HeaderBar.tsx";
import {AutoComplete, Menu, Select, Table} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import {columns, data, DataType, onChange} from "../data/homeAssessmentHistoryData.ts";


const RiskRegistrationPage = () => {

    const options = [
        { id: '1', value: 'Burns Bay Road' },
        { id: '2', value: 'Downing Street' },
        { id: '3', value: 'Wall Street' },
    ];

    // const filterOption: SelectProps['filterOption'] = (input, option) => (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());

    const filterOption = (inputValue: string, option: {id:string; value:string} | undefined) => {
        return option!.value.toUpperCase().indexOf(inputValue.toUpperCase()) !== -1;
    }

    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Risk Registration/Assessment</h3>
                    {/*<iframe src="http://localhost:5173" width="1920px" height="1080px" frameborder="0"></iframe>*/}
                    <div className='standard-item-row-container'>
                        <Select showSearch className='standard-dropdown' placeholder="Type of Prodcut" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                        <AutoComplete className='standard-dropdown' options={options} placeholder="Risk Category" filterOption={filterOption}/>
                        <AutoComplete className='standard-dropdown' options={options} placeholder="Description" filterOption={filterOption}/>
                        <AutoComplete className='standard-dropdown' options={options} placeholder="Potential Impact" filterOption={filterOption}/>
                        <AutoComplete className='standard-dropdown' options={options} placeholder="Controls" filterOption={filterOption}/>
                        <Select showSearch className='standard-dropdown' placeholder="Status" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                        <Select showSearch className='standard-dropdown' placeholder="Likelihood" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                        <Select showSearch className='standard-dropdown' placeholder="Severity" /> {/*onChange={handleOrgChange} options={optionsOrg} filterOption={filterOption} value={orgSelectedId || undefined}*/}
                        <Select mode="multiple" className='standard-dropdown' placeholder="Residual Risk" /> {/*onChange={handleFrameworkChange} options={options} value={frameworkSelectedIds}*/}
                    </div>
                    <div className='simple-item-row-container'>
                        <button className="add-button" onClick={()=>console.log('')}>Save</button>
                        <button className="add-button" style={{marginLeft:'5px'}} onClick={()=>console.log('')}>Clear</button>
                        <button className="delete-button" style={{marginLeft:'5px'}} onClick={()=>console.log('')}>Delete</button>
                    </div>
                    <div style={{ marginTop: '5rem', marginBottom: '1rem' }}>
                        <h1 className="framework-title">Risks</h1>
                        <Table <DataType>
                            columns={columns}
                            dataSource={data}
                            onChange={onChange}
                            showSorterTooltip={{ target: 'sorter-icon' }}
                            style={{marginTop:'1rem'}}
                            onRow={(record) => {return { onClick: () => {console.log(record);}, style: { cursor: 'pointer'} }; }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RiskRegistrationPage;
