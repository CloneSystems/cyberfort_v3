import React, { useEffect, useState } from 'react';
import { Table, Select, Card, Typography, Spin, Alert } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import HeaderBar from '../components/HeaderBar.tsx';
import { Menu } from 'antd';
import { MenuItems } from '../constants/menuItems.tsx';
import useObjectiveStore from '../store/useObjectiveStore.ts';
import useFrameworksStore from '../store/useFrameworksStore.ts';
import type { ColumnsType } from 'antd/es/table';
import InfoTitle from '../components/InfoTitle.tsx';
import { ObjectivesChecklistInfo } from '../constants/infoContent.tsx';

const { Title, Text } = Typography;
const { Option } = Select;

interface ObjectiveTableData {
    key: string;
    title: string;
    requirement_description: string | null;
    objective_utilities: string | null;
    compliance_status: string | null;
    compliance_status_id: string | null;
}

const ObjectivesChecklistPage: React.FC = () => {
    const [selectedFrameworkId, setSelectedFrameworkId] = useState<string | null>(null);

    const {
        chaptersWithObjectives,
        complianceStatuses,
        loading,
        error,
        fetchObjectivesChecklist,
        fetchComplianceStatuses,
        updateObjectiveComplianceStatus
    } = useObjectiveStore();

    const {
        frameworks,
        loading: frameworksLoading,
        fetchFrameworks
    } = useFrameworksStore();

    useEffect(() => {
        fetchFrameworks();
        fetchComplianceStatuses();
    }, [fetchFrameworks, fetchComplianceStatuses]);

    useEffect(() => {
        if (selectedFrameworkId) {
            fetchObjectivesChecklist(selectedFrameworkId);
        }
    }, [selectedFrameworkId, fetchObjectivesChecklist]);

    const handleComplianceStatusChange = async (objectiveId: string, statusId: string) => {
        await updateObjectiveComplianceStatus(objectiveId, statusId, selectedFrameworkId || undefined);
    };

    const getStatusColor = (status: string | null) => {
        switch (status) {
            case 'compliant':
                return '#52c41a';
            case 'partially compliant':
                return '#faad14';
            case 'not compliant':
                return '#98D982';
            case 'in review':
                return '#1890ff';
            case 'not applicable':
                return '#d9d9d9';
            case 'not assessed':
            default:
                return '#8c8c8c';
        }
    };

    const columns: ColumnsType<ObjectiveTableData> = [
        {
            title: 'Objective Title',
            dataIndex: 'title',
            key: 'title',
            width: '30%',
            render: (text: string) => <Text strong>{text}</Text>,
        },
        {
            title: 'Requirement Description',
            dataIndex: 'requirement_description',
            key: 'requirement_description',
            width: '25%',
            render: (text: string | null) => text || '-',
        },
        {
            title: 'Objective Utilities',
            dataIndex: 'objective_utilities',
            key: 'objective_utilities',
            width: '25%',
            render: (text: string | null) => text || '-',
        },
        {
            title: 'Compliance Status',
            dataIndex: 'compliance_status',
            key: 'compliance_status',
            width: '20%',
            render: (status: string | null, record: ObjectiveTableData) => (
                <Select
                    value={record.compliance_status_id || undefined}
                    placeholder="Select status"
                    style={{ width: '100%', minWidth: '200px' }}
                    onChange={(value) => handleComplianceStatusChange(record.key, value)}
                >
                    {complianceStatuses.map((complianceStatus) => (
                        <Option key={complianceStatus.id} value={complianceStatus.id}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <div
                                    style={{
                                        width: 8,
                                        height: 8,
                                        borderRadius: '50%',
                                        backgroundColor: getStatusColor(complianceStatus.status_name),
                                        marginRight: 8,
                                    }}
                                />
                                {complianceStatus.status_name}
                            </div>
                        </Option>
                    ))}
                </Select>
            ),
        },
    ];

    if (error) {
        return (
            <div>
                <HeaderBar />
                <div className={'page-parent'}>
                    <Menu style={{ width: 256 }} defaultSelectedKeys={['1.6']} defaultOpenKeys={['1.6']} mode="inline" items={MenuItems()} />
                    <div className={'page-content'}>
                        <Alert message="Error" description={error} type="error" showIcon />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} defaultSelectedKeys={['1.6']} defaultOpenKeys={['1.6']} mode="inline" items={MenuItems()} />
                <div className={'page-content'}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
                        <CheckCircleOutlined style={{ fontSize: 24, marginRight: 12, color: '#1890ff' }} />
                        <InfoTitle 
                            title="Objectives Checklist" 
                            infoContent={ObjectivesChecklistInfo}
                            className="page-title"
                        />
                    </div>

                    <Text type="secondary" style={{ marginBottom: 24, display: 'block' }}>
                        Review and update the compliance status for each objective across all chapters.
                    </Text>

                    <div style={{ marginBottom: 24 }}>
                        <Text strong style={{ display: 'block', marginBottom: 8 }}>Select Framework:</Text>
                        <Select
                            value={selectedFrameworkId}
                            placeholder="Please select a framework to view objectives"
                            style={{ width: '100%', maxWidth: 400 }}
                            onChange={(value) => setSelectedFrameworkId(value)}
                            loading={frameworksLoading}
                        >
                            {frameworks.map((framework) => (
                                <Option key={framework.id} value={framework.id}>
                                    {framework.organisation_domain ? `${framework.name}(${framework.organisation_domain})` : framework.name}
                                </Option>
                            ))}
                        </Select>
                    </div>

                    {!selectedFrameworkId ? (
                        <Card>
                            <div style={{ textAlign: 'center', padding: '50px 0' }}>
                                <CheckCircleOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
                                <Title level={4} type="secondary">Select a Framework</Title>
                                <Text type="secondary">
                                    Please select a framework from the dropdown above to view its objectives checklist.
                                </Text>
                            </div>
                        </Card>
                    ) : loading ? (
                        <div style={{ textAlign: 'center', padding: '50px 0' }}>
                            <Spin size="large" />
                            <div style={{ marginTop: 16 }}>Loading objectives checklist...</div>
                        </div>
                    ) : (
                        <div>
                            {chaptersWithObjectives.map((chapter) => (
                                <Card
                                    key={chapter.id}
                                    title={
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            <Title level={4} style={{ margin: 0 }}>
                                                {chapter.title}
                                            </Title>
                                            <Text type="secondary" style={{ marginLeft: 16 }}>
                                                ({chapter.objectives.length} objectives)
                                            </Text>
                                        </div>
                                    }
                                    style={{ marginBottom: 24 }}
                                    styles={{ body: { padding: 0 } }}
                                >
                                    {chapter.objectives.length > 0 ? (
                                        <Table<ObjectiveTableData>
                                            columns={columns}
                                            dataSource={chapter.objectives.map((objective) => ({
                                                key: objective.id,
                                                title: objective.title,
                                                requirement_description: objective.requirement_description,
                                                objective_utilities: objective.objective_utilities,
                                                compliance_status: objective.compliance_status,
                                                compliance_status_id: objective.compliance_status_id,
                                            }))}
                                            pagination={false}
                                            size="small"
                                        />
                                    ) : (
                                        <div style={{ padding: 24, textAlign: 'center' }}>
                                            <Text type="secondary">No objectives found for this chapter.</Text>
                                        </div>
                                    )}
                                </Card>
                            ))}

                            {chaptersWithObjectives.length === 0 && (
                                <Card>
                                    <div style={{ textAlign: 'center', padding: '50px 0' }}>
                                        <CheckCircleOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
                                        <Title level={4} type="secondary">No Chapters Found</Title>
                                        <Text type="secondary">
                                            No chapters with objectives are available. Please create some chapters and objectives first.
                                        </Text>
                                    </div>
                                </Card>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ObjectivesChecklistPage;
