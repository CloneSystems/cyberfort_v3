import type { TableColumnsType } from "antd";
import useRiskStore, { Risk } from "../store/useRiskStore";

export const RisksGridColumns = (): TableColumnsType<Risk> => {
    const { risks, productTypes, riskStatuses, riskSeverities } = useRiskStore();

    // Extract distinct values for filtering
    const distinctCategories = [...new Set(risks.map(risk => risk.risk_category_name))];
    const distinctProductTypes = [...new Set(risks.map(risk => risk.product_type).filter(Boolean))];
    const distinctStatuses = [...new Set(risks.map(risk => risk.risk_status).filter(Boolean))];
    const distinctSeverities = [...new Set(risks.map(risk => risk.risk_severity).filter(Boolean))];
    const distinctLikelihoods = [...new Set(risks.map(risk => risk.likelihood).filter(Boolean))];
    const distinctResidualRisks = [...new Set(risks.map(risk => risk.residual_risk).filter(Boolean))];
    const distinctOrganisations = [...new Set(risks.map(risk => risk.organisation_name).filter(Boolean))];

    // Create filters array from distinct values
    const categoryFilter = distinctCategories.map(category => ({
        text: category,
        value: category,
    }));

    const productTypeFilter = distinctProductTypes.map(type => ({
        text: type,
        value: type,
    }));

    const statusFilter = distinctStatuses.map(status => ({
        text: status,
        value: status,
    }));

    const severityFilter = distinctSeverities.map(severity => ({
        text: severity,
        value: severity,
    }));

    const likelihoodFilter = distinctLikelihoods.map(likelihood => ({
        text: likelihood,
        value: likelihood,
    }));

    const residualRiskFilter = distinctResidualRisks.map(residualRisk => ({
        text: residualRisk,
        value: residualRisk,
    }));

    const organisationFilter = distinctOrganisations.map(org => ({
        text: org,
        value: org,
    }));

    return [
        {
            title: 'Risk Category',
            dataIndex: 'risk_category_name',
            key: 'risk_category_name',
            showSorterTooltip: { target: 'full-header' },
            filters: categoryFilter,
            onFilter: (value, record) => record.risk_category_name.indexOf(value as string) === 0,
            sorter: (a, b) => a.risk_category_name.localeCompare(b.risk_category_name),
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Product Type',
            dataIndex: 'product_type_id',
            key: 'product_type',
            showSorterTooltip: { target: 'full-header' },
            filters: productTypeFilter,
            onFilter: (value, record) => {
                const productType = productTypes.find(pt => pt.id === record.product_type_id);
                return productType?.name?.indexOf(value as string) === 0;
            },
            sorter: (a, b) => {
                const aType = productTypes.find(pt => pt.id === a.product_type_id)?.name || '';
                const bType = productTypes.find(pt => pt.id === b.product_type_id)?.name || '';
                return aType.localeCompare(bType);
            },
            render: (text, record) => {
                const productType = productTypes.find(pt => pt.id === record.product_type_id);
                return productType?.name || '-';
            },
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Description',
            dataIndex: 'risk_category_description',
            key: 'risk_category_description',
            showSorterTooltip: { target: 'full-header' },
            sorter: (a, b) => {
                const aDesc = a.risk_category_description || '';
                const bDesc = b.risk_category_description || '';
                return aDesc.localeCompare(bDesc);
            },
            render: (text) => text || '-',
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Controls',
            dataIndex: 'risk_control',
            key: 'risk_control',
            showSorterTooltip: { target: 'full-header' },
            sorter: (a, b) => {
                const aControl = a.risk_control || '';
                const bControl = b.risk_control || '';
                return aControl.localeCompare(bControl);
            },
            render: (text) => text || '-',
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Status',
            dataIndex: 'risk_status_id',
            key: 'risk_status',
            showSorterTooltip: { target: 'full-header' },
            filters: statusFilter,
            onFilter: (value, record) => {
                const status = riskStatuses.find(s => s.id === record.risk_status_id);
                return status?.risk_status_name?.indexOf(value as string) === 0;
            },
            sorter: (a, b) => {
                const aStatus = riskStatuses.find(s => s.id === a.risk_status_id)?.risk_status_name || '';
                const bStatus = riskStatuses.find(s => s.id === b.risk_status_id)?.risk_status_name || '';
                return aStatus.localeCompare(bStatus);
            },
            render: (text, record) => {
                const status = riskStatuses.find(s => s.id === record.risk_status_id);
                return status?.risk_status_name || '-';
            },
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Likelihood',
            dataIndex: 'likelihood',
            key: 'likelihood',
            showSorterTooltip: { target: 'full-header' },
            filters: likelihoodFilter,
            onFilter: (value, record) => record.likelihood?.indexOf(value as string) === 0,
            sorter: (a, b) => {
                const aLikelihood = a.likelihood || '';
                const bLikelihood = b.likelihood || '';
                return aLikelihood.localeCompare(bLikelihood);
            },
            render: (text) => {
                const severity = riskSeverities.find(s => s.id === text);
                return severity?.risk_severity_name || text || '-';
            },
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Severity',
            dataIndex: 'risk_severity_id',
            key: 'risk_severity',
            showSorterTooltip: { target: 'full-header' },
            filters: severityFilter,
            onFilter: (value, record) => {
                const severity = riskSeverities.find(s => s.id === record.risk_severity_id);
                return severity?.risk_severity_name?.indexOf(value as string) === 0;
            },
            sorter: (a, b) => {
                const aSeverity = riskSeverities.find(s => s.id === a.risk_severity_id)?.risk_severity_name || '';
                const bSeverity = riskSeverities.find(s => s.id === b.risk_severity_id)?.risk_severity_name || '';
                return aSeverity.localeCompare(bSeverity);
            },
            render: (text, record) => {
                const severity = riskSeverities.find(s => s.id === record.risk_severity_id);
                return severity?.risk_severity_name || '-';
            },
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Residual Risk',
            dataIndex: 'residual_risk',
            key: 'residual_risk',
            showSorterTooltip: { target: 'full-header' },
            filters: residualRiskFilter,
            onFilter: (value, record) => record.residual_risk?.indexOf(value as string) === 0,
            sorter: (a, b) => {
                const aResidualRisk = a.residual_risk || '';
                const bResidualRisk = b.residual_risk || '';
                return aResidualRisk.localeCompare(bResidualRisk);
            },
            render: (text) => {
                const severity = riskSeverities.find(s => s.id === text);
                return severity?.risk_severity_name || text || '-';
            },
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
            title: 'Potential Impact',
            dataIndex: 'risk_potential_impact',
            key: 'risk_potential_impact',
            showSorterTooltip: { target: 'full-header' },
            sorter: (a, b) => {
                const aImpact = a.risk_potential_impact || '';
                const bImpact = b.risk_potential_impact || '';
                return aImpact.localeCompare(bImpact);
            },
            render: (text) => text || '-',
            sortDirections: ['descend', 'ascend'],
        },
    ];
};

export const onRisksTableChange = (pagination: any, filters: any, sorter: any, extra: any) => {
    console.log('Table params:', pagination, filters, sorter, extra);
};
