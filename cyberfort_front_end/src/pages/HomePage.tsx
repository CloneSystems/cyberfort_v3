// src/pages/HomePage.tsx
import { useEffect } from "react";
import HeaderBar from "../components/HeaderBar.tsx";
import { MenuProps, Table } from 'antd';
import { Menu } from 'antd';
import { MenuItems } from "../constants/menuItems.tsx";
import { Chart } from "react-google-charts";
import { useLocation } from 'wouter';
import useDashboardStore from "../store/useDashboardStore.ts";
import type { TableColumnsType, TableProps } from 'antd';

// Define the data type for the assessment table
interface AssessmentTableType {
    key: string;
    name: string;
    framework: string;
    user: string;
    progress: number;
    status: string;
}

const HomePage = () => {
    const [, setLocation] = useLocation();
    const {
        metrics,
        pieChartData,
        frameworks,
        assessments,
        loading,
        fetchDashboardMetrics,
        fetchPieChartData,
        fetchFrameworks,
        fetchAssessments
    } = useDashboardStore();

    useEffect(() => {
        // Fetch all dashboard data when component mounts
        fetchDashboardMetrics();
        fetchPieChartData();
        fetchFrameworks();
        fetchAssessments();
    }, [fetchDashboardMetrics, fetchPieChartData, fetchFrameworks, fetchAssessments]);

    // Prepare pie chart data
    const pieData = [
        ["Assessment Status", "Count"],
        ["Completed", pieChartData.completed],
        ["In Progress", pieChartData.inProgress]
    ];

    const pieOptions = {
        title: "Assessment Status",
    };

    // Define columns for the assessment table
    const columns: TableColumnsType<AssessmentTableType> = [
        {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
            sorter: (a, b) => a.name.localeCompare(b.name),
        },
        {
            title: 'Framework',
            dataIndex: 'framework',
            key: 'framework',
            sorter: (a, b) => a.framework.localeCompare(b.framework),
        },
        {
            title: 'User',
            dataIndex: 'user',
            key: 'user',
            sorter: (a, b) => a.user.localeCompare(b.user),
        },
        {
            title: 'Progress',
            dataIndex: 'progress',
            key: 'progress',
            render: (progress) => `${progress}%`,
            sorter: (a, b) => a.progress - b.progress,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            sorter: (a, b) => a.status.localeCompare(b.status),
        },
    ];

    // Prepare table data from assessments
    const tableData: AssessmentTableType[] = assessments.map(assessment => ({
        key: assessment.id,
        name: assessment.name,
        framework: assessment.framework,
        user: assessment.user,
        progress: assessment.progress,
        status: assessment.status
    }));

    const onTableChange: TableProps<AssessmentTableType>['onChange'] = (pagination, filters, sorter, extra) => {
        console.log('Table params:', pagination, filters, sorter, extra);
    };

    const onClick: MenuProps['onClick'] = (e) => {
        console.log('click ', e);
    };

    // Navigate to audit assessment page
    const handleNewAssessment = (frameworkId: string) => {
        setLocation(`/audit_assessment?framework=${frameworkId}`);
    };

    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu onClick={onClick} style={{ width: 256 }} defaultSelectedKeys={['1.1']} defaultOpenKeys={['1.1']} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Dashboard</h3>
                    <div className={'flex-row-wrap-space'}>
                        <div className={'home-metric-item'}>
                            <p style={{fontWeight:'bold'}}>{metrics.totalAssessments}</p>
                            <p style={{color:'grey'}}>Total Assessments</p>
                        </div>
                        <div className={'home-metric-item'}>
                            <p style={{fontWeight:'bold'}}>{metrics.completedAssessments}</p>
                            <p style={{color:'grey'}}>Completed Assessments</p>
                        </div>
                        <div className={'home-metric-item'}>
                            <p style={{fontWeight:'bold'}}>{metrics.complianceFrameworks}</p>
                            <p style={{color:'gray'}}>Compliance Frameworks</p>
                        </div>
                    </div>
                    <div className={'flex-row-wrap-space'}>
                        <div className={'home-action-item'}>
                            <h5 className={'page-title'}>Assessment Status</h5>
                            <div>
                                <Chart
                                    style={{ paddingLeft:'20px', paddingTop:'10px'}}
                                    chartType="PieChart"
                                    data={pieData}
                                    options={pieOptions}
                                    width={"100%"}
                                    height={"400px"}
                                    loader={<div>Loading Chart...</div>}
                                />
                            </div>
                        </div>
                        <div className={'home-action-item'}>
                            <h5 className={'page-title'}>Frameworks</h5>
                            {loading ? (
                                <div>Loading frameworks...</div>
                            ) : (
                                frameworks.map((framework) => (
                                    <div key={framework.id} className={'home-action-framework-item'}>
                                        <p style={{fontWeight:'bold'}}>{framework.name}</p>
                                        <p style={{color:'grey', fontSize:'12px'}}>{framework.description}</p>
                                        <button
                                            className={'home-action-framework-item-button'}
                                            onClick={() => handleNewAssessment(framework.id)}
                                        >
                                            New Assessment
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                    <div className={'home-assessment-history'}>
                        <h5 className={'page-title'}>Assessment History</h5>
                        <Table<AssessmentTableType>
                            columns={columns}
                            dataSource={tableData}
                            onChange={onTableChange}
                            loading={loading}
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
