import type { TableColumnsType } from "antd";
import usePolicyStore, { Policy } from "../store/usePolicyStore";

export const PolicyGridColumns = (): TableColumnsType<Policy> => {
    const { policies } = usePolicyStore();

    // Extract distinct values for filtering
    const distinctTitles = [...new Set(policies.map(policy => policy.title))];
    const distinctStatuses = [...new Set(policies.map(policy => policy.status).filter(Boolean))];
    const distinctOrganisations = [...new Set(policies.map(policy => policy.organisation_name).filter(Boolean))];
    // Note: distinctFrameworks, distinctObjectives, and distinctChapters are available for future filtering implementation
    // const distinctFrameworks = [...new Set(policies.flatMap(policy => policy.frameworks || []))];
    // const distinctObjectives = [...new Set(policies.flatMap(policy => policy.objectives || []))];
    // const distinctChapters = [...new Set(policies.flatMap(policy => policy.chapters || []))];

    // Create filters array from distinct values
    const titleFilter = distinctTitles.map(title => ({
        text: title,
        value: title,
    }));

    const statusFilter = distinctStatuses.map(status => ({
        text: status,
        value: status,
    }));

    const organisationFilter = distinctOrganisations.map(org => ({
        text: org,
        value: org,
    }));

    return [
        {
            title: 'Title',
            dataIndex: 'title',
            key: 'title',
            showSorterTooltip: { target: 'full-header' },
            filters: titleFilter,
            onFilter: (value, record) => record.title.indexOf(value as string) === 0,
            sorter: (a, b) => a.title.localeCompare(b.title),
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Body',
            dataIndex: 'body',
            key: 'body',
            showSorterTooltip: { target: 'full-header' },
            sorter: (a, b) => {
                const aBody = a.body || '';
                const bBody = b.body || '';
                return aBody.localeCompare(bBody);
            },
            render: (text) => text || '-',
            sortDirections: ['descend', 'ascend'],
            ellipsis: true,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            showSorterTooltip: { target: 'full-header' },
            filters: statusFilter,
            onFilter: (value, record) => record.status?.indexOf(value as string) === 0,
            sorter: (a, b) => {
                const aStatus = a.status || '';
                const bStatus = b.status || '';
                return aStatus.localeCompare(bStatus);
            },
            render: (text) => text || '-',
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Organisation',
            dataIndex: 'organisation_name',
            key: 'organisation_name',
            showSorterTooltip: { target: 'full-header' },
            filters: organisationFilter,
            onFilter: (value, record) => record.organisation_name?.indexOf(value as string) === 0,
            sorter: (a, b) => {
                const aOrg = a.organisation_name || '';
                const bOrg = b.organisation_name || '';
                return aOrg.localeCompare(bOrg);
            },
            render: (text) => text || '-',
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Frameworks',
            dataIndex: 'frameworks',
            key: 'frameworks',
            showSorterTooltip: { target: 'full-header' },
            render: (frameworks) => frameworks ? frameworks.join(', ') : '-',
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Chapters',
            dataIndex: 'chapters',
            key: 'chapters',
            showSorterTooltip: { target: 'full-header' },
            render: (chapters) => chapters ? chapters.join(', ') : '-',
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Objectives',
            dataIndex: 'objectives',
            key: 'objectives',
            showSorterTooltip: { target: 'full-header' },
            render: (objectives) => objectives ? objectives.join(', ') : '-',
            sortDirections: ['descend', 'ascend'],
        },
    ];
};

export const onPolicyTableChange = (pagination: any, filters: any, sorter: any, extra: any) => {
    console.log('Table params:', pagination, filters, sorter, extra);
};
