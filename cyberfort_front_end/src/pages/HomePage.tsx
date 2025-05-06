// src/pages/HomePage.tsx
import HeaderBar from "../components/HeaderBar.tsx";
import {MenuProps, Table} from 'antd';
import { Menu } from 'antd';
import { MenuItems } from "../constants/menuItems.tsx";
import {frameworks} from "../data/frameworksData.ts";
import {Chart} from "react-google-charts";
import {options, pieData} from "../data/homePieData.ts";
import {columns, data, DataType, onChange} from "../data/homeAssessmentHistoryData.ts";


const HomePage = () => {


    const onClick: MenuProps['onClick'] = (e) => {
        console.log('click ', e);
    };

    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu onClick={onClick} style={{ width: 256 }} defaultSelectedKeys={['1.1']} defaultOpenKeys={['1.1']} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Dashboard</h3>
                    <div className={'flex-row-wrap-space'}>
                        <div className={'home-metric-item'}><p style={{fontWeight:'bold'}}>2</p><p style={{color:'grey'}}>Total Assessments</p></div>
                        <div className={'home-metric-item'}><p style={{fontWeight:'bold'}}>2</p><p style={{color:'grey'}}>Completed Assessments</p></div>
                        <div className={'home-metric-item'}><p style={{fontWeight:'bold'}}>2</p><p style={{color:'gray'}}>Compliance Frameworks</p></div>
                    </div>
                    <div className={'flex-row-wrap-space'}>
                        <div className={'home-action-item'}>
                            <h5 className={'page-title'}>Assessment Status</h5>
                            <div>
                                <Chart style={{ paddingLeft:'20px', paddingTop:'10px'}} chartType="PieChart" data={pieData} options={options} width={"100%"} height={"400px"}/>
                            </div>
                        </div>
                        <div className={'home-action-item'}>
                            <h5 className={'page-title'}>Frameworks</h5>
                            {frameworks.map((framework, index) => (
                                <div key={index} className={'home-action-framework-item'}>
                                    <p style={{fontWeight:'bold'}}>{framework.name}</p>
                                    <p style={{color:'grey', fontSize:'12px'}}>{framework.description}</p>
                                    <button className={'home-action-framework-item-button'}>New Assessment</button>
                                </div>
                            ))}
                        </div>

                    </div>
                    <div className={'home-assessment-history'}>
                        <h5 className={'page-title'}>Assessment History</h5>
                        <Table <DataType>
                            columns={columns}
                            dataSource={data}
                            onChange={onChange}
                            showSorterTooltip={{ target: 'sorter-icon' }}
                            style={{marginTop:'1rem'}}
                        />
                    </div>
                </div>
            </div>
        </div>

    );
};

export default HomePage;
