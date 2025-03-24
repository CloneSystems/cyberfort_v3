// src/pages/HomePage.tsx
import { useEffect, useState } from "react";
import useAuthStore from "../store/useAuthStore";
import HeaderBar from "../components/HeaderBar.tsx";
import {MenuProps, Table} from 'antd';
import { Menu } from 'antd';
import { MenuItems } from "../constants/menuItems.tsx";
import {frameworks} from "../data/frameworksData.ts";
import {Chart} from "react-google-charts";
import {options, pieData} from "../data/homePieData.ts";
import {columns, data, DataType, onChange} from "../data/homeAssessmentHistoryData.ts";


const HomePage = () => {
    const [, setUserData] = useState<never>();
    const [, setLoading] = useState<boolean>(false);
    const [, setError] = useState<string | null>(null);

    // Get token and authentication status from auth store
    const { isAuthenticated, getAuthHeader } = useAuthStore();

    const fetchProtectedData = async () => {
        setLoading(true);
        setError(null);

        try {
            const authHeader = getAuthHeader();

            const response = await fetch('http://localhost:8000/api/user/profile', {
                headers: {
                    ...authHeader,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch user data');
            }

            const data = await response.json();
            setUserData(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    // Automatically fetch user data when the component mounts if authenticated
    useEffect(() => {
        if (isAuthenticated) {
            fetchProtectedData().then(r => console.log(r));
        }
    }, [isAuthenticated]);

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
