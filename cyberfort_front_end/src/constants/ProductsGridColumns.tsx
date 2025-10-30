import type { TableColumnsType } from "antd";
import useProductStore, { Product } from "../store/useProductStore";

export const ProductsGridColumns = (): TableColumnsType<Product> => {
    const { products } = useProductStore();

    // Extract distinct values for filtering
    const distinctNames = [...new Set(products.map(product => product.product_name))];
    const distinctVersions = [...new Set(products.map(product => product.product_version))];
    const distinctStatuses = [...new Set(products.map(product => product.product_status).filter(Boolean))];
    const distinctOperators = [...new Set(products.map(product => product.economic_operator).filter(Boolean))];
    const distinctTypes = [...new Set(products.map(product => product.product_type).filter(Boolean))];
    const distinctCriticalities = [...new Set(products.map(product => product.criticality).filter(Boolean))];
    const distinctOrganisations = [...new Set(products.map(product => product.organisation_name).filter(Boolean))];

    // Create filters array from distinct values
    const nameFilter = distinctNames.map(name => ({
        text: name,
        value: name,
    }));

    const versionFilter = distinctVersions.map(version => ({
        text: version,
        value: version,
    }));

    const statusFilter = distinctStatuses.map(status => ({
        text: status,
        value: status,
    }));

    const operatorFilter = distinctOperators.map(operator => ({
        text: operator,
        value: operator,
    }));

    const typeFilter = distinctTypes.map(type => ({
        text: type,
        value: type,
    }));

    const criticalityFilter = distinctCriticalities.map(criticality => ({
        text: criticality,
        value: criticality,
    }));

    const organisationFilter = distinctOrganisations.map(org => ({
        text: org,
        value: org,
    }));

    return [
        {
            title: 'Product Name',
            dataIndex: 'product_name',
            key: 'product_name',
            showSorterTooltip: { target: 'full-header' },
            filters: nameFilter,
            onFilter: (value, record) => record.product_name.indexOf(value as string) === 0,
            sorter: (a, b) => a.product_name.localeCompare(b.product_name),
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Version',
            dataIndex: 'product_version',
            key: 'product_version',
            showSorterTooltip: { target: 'full-header' },
            filters: versionFilter,
            onFilter: (value, record) => record.product_version.indexOf(value as string) === 0,
            sorter: (a, b) => a.product_version.localeCompare(b.product_version),
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Status',
            dataIndex: 'product_status',
            key: 'product_status',
            showSorterTooltip: { target: 'full-header' },
            filters: statusFilter,
            onFilter: (value, record) => record.product_status?.indexOf(value as string) === 0,
            sorter: (a, b) => {
                const aStatus = a.product_status || '';
                const bStatus = b.product_status || '';
                return aStatus.localeCompare(bStatus);
            },
            render: (text) => text || '-',
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Economic Operator',
            dataIndex: 'economic_operator',
            key: 'economic_operator',
            showSorterTooltip: { target: 'full-header' },
            filters: operatorFilter,
            onFilter: (value, record) => record.economic_operator?.indexOf(value as string) === 0,
            sorter: (a, b) => {
                const aOperator = a.economic_operator || '';
                const bOperator = b.economic_operator || '';
                return aOperator.localeCompare(bOperator);
            },
            render: (text) => text || '-',
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Product Type',
            dataIndex: 'product_type',
            key: 'product_type',
            showSorterTooltip: { target: 'full-header' },
            filters: typeFilter,
            onFilter: (value, record) => record.product_type?.indexOf(value as string) === 0,
            sorter: (a, b) => {
                const aType = a.product_type || '';
                const bType = b.product_type || '';
                return aType.localeCompare(bType);
            },
            render: (text) => text || '-',
            sortDirections: ['descend', 'ascend'],
        },
        {
            title: 'Criticality',
            dataIndex: 'criticality',
            key: 'criticality',
            showSorterTooltip: { target: 'full-header' },
            filters: criticalityFilter,
            onFilter: (value, record) => record.criticality?.indexOf(value as string) === 0,
            sorter: (a, b) => {
                const aCriticality = a.criticality || '';
                const bCriticality = b.criticality || '';
                return aCriticality.localeCompare(bCriticality);
            },
            render: (text) => {
                if (!text) return '-';
                return text.length > 100 ? `${text.substring(0, 100)}...` : text;
            },
            sortDirections: ['descend', 'ascend'],
            width: 400,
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
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            showSorterTooltip: { target: 'full-header' },
            sorter: (a, b) => a.description.localeCompare(b.description),
            render: (text) => {
                if (!text) return '-';
                return text.length > 50 ? `${text.substring(0, 50)}...` : text;
            },
            sortDirections: ['descend', 'ascend'],
            width: 150,
        },
        {
            title: 'SBOM',
            dataIndex: 'sbom',
            key: 'sbom',
            showSorterTooltip: { target: 'full-header' },
            sorter: (a, b) => {
                const aSbom = a.sbom || '';
                const bSbom = b.sbom || '';
                return aSbom.localeCompare(bSbom);
            },
            render: (text) => {
                if (!text) return '-';
                return text.length > 50 ? `${text.substring(0, 50)}...` : text;
            },
            sortDirections: ['descend', 'ascend'],
            width: 150,
        },
    ];
};

export const onProductsTableChange = (pagination: any, filters: any, sorter: any, extra: any) => {
    console.log('Table params:', pagination, filters, sorter, extra);
};
