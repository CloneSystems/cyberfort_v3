import React, { useEffect, useState } from 'react';
import { Table, Select, Space, Card, Typography, Tag, Spin, Alert, Menu, MenuProps, Button, Tooltip } from 'antd';
import { HistoryOutlined, UserOutlined, ClockCircleOutlined, ReloadOutlined, FileTextOutlined } from '@ant-design/icons';
import { useHistoryStore, HistoryEntry } from '../store/historyStore';
import useAuthStore from '../store/useAuthStore';
import useUserStore from '../store/useUserStore';
import type { ColumnsType } from 'antd/es/table';
import HeaderBar from '../components/HeaderBar';
import { MenuItems } from '../constants/menuItems';
import InfoTitle from '../components/InfoTitle';

const { Text } = Typography;
const { Option } = Select;

const HistoryAreaPage: React.FC = () => {
  const {
    historyEntries,
    loading,
    error,
    fetchHistory,
    clearError
  } = useHistoryStore();

  const { user } = useAuthStore();
  const { current_user, fetchCurrentUser } = useUserStore();

  // Filter states
  const [tableFilter, setTableFilter] = useState<string>('all');
  const [actionFilter, setActionFilter] = useState<string>('all');

  useEffect(() => {
    // Fetch current user data if not already loaded
    if (!current_user || !current_user.role_name) {
      fetchCurrentUser();
    }
    // Fetch history on component mount
    fetchHistory();
  }, [fetchCurrentUser, fetchHistory]);

  useEffect(() => {
    if (error) {
      clearError();
    }
  }, [error, clearError]);

  const handleFilterChange = () => {
    fetchHistory(tableFilter, actionFilter);
  };

  const handleRefresh = () => {
    fetchHistory(tableFilter, actionFilter);
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'insert':
        return 'success';
      case 'update':
        return 'processing';
      case 'delete':
        return 'error';
      default:
        return 'default';
    }
  };

  const getTableDisplayName = (tableName: string) => {
    const tableMap: { [key: string]: string } = {
      'products': 'Products',
      'policies': 'Policies',
      'risks': 'Risks',
      'objectives': 'Objectives'
    };
    return tableMap[tableName] || tableName;
  };

  const extractMeaningfulValue = (data: any): string => {
    if (!data) return 'null';

    // If it's a simple value wrapped in an object with 'value' property (UPDATE operations)
    if (data.value !== undefined) {
      return String(data.value);
    }

    // For complex objects (INSERT/DELETE operations), extract key identifying fields
    if (typeof data === 'object') {
      // Try to find meaningful identifying fields in order of priority
      const meaningfulFields = ['name', 'title', 'description', 'status', 'type', 'label', 'email', 'product_name', 'policy_name', 'risk_name'];

      for (const field of meaningfulFields) {
        if (data[field] !== undefined && data[field] !== null) {
          return String(data[field]);
        }
      }

      // If no meaningful field found, show a brief summary of available fields
      const keys = Object.keys(data).filter(key => !['id', 'created_at', 'updated_at', 'organisation_id'].includes(key));
      if (keys.length > 0) {
        const firstKey = keys[0];
        const value = data[firstKey];
        if (typeof value === 'string' || typeof value === 'number') {
          return `${firstKey}: ${String(value)}`;
        }
      }

      // Last resort: show object type info
      return `[Object with ${Object.keys(data).length} fields]`;
    }

    return String(data);
  };

  const formatDataChange = (oldData: any, newData: any, action: string) => {
    if (action === 'insert') {
      const meaningfulValue = extractMeaningfulValue(newData);
      return (
        <div>
          <div>
            <Text type="success">New record created</Text>
          </div>
          <div style={{ marginTop: 4 }}>
            <Text strong style={{ fontSize: 12 }}>
              {meaningfulValue}
            </Text>
          </div>
        </div>
      );
    } else if (action === 'delete') {
      const meaningfulValue = extractMeaningfulValue(oldData);
      return (
        <div>
          <div>
            <Text type="danger">Record deleted</Text>
          </div>
          <div style={{ marginTop: 4 }}>
            <Text strong style={{ fontSize: 12 }}>
              {meaningfulValue}
            </Text>
          </div>
        </div>
      );
    } else if (action === 'update' && oldData && newData) {
      const oldValue = extractMeaningfulValue(oldData);
      const newValue = extractMeaningfulValue(newData);

      return (
        <div>
          <div>
            <Text type="secondary">From: </Text>
            <Text code style={{ fontSize: 12 }}>
              {oldValue}
            </Text>
          </div>
          <div style={{ marginTop: 2 }}>
            <Text type="secondary">To: </Text>
            <Text code style={{ fontSize: 12 }}>
              {newValue}
            </Text>
          </div>
        </div>
      );
    }
    return <Text type="secondary">No data</Text>;
  };

  const columns: ColumnsType<HistoryEntry> = [
    {
      title: 'Timestamp',
      dataIndex: 'last_timestamp',
      key: 'last_timestamp',
      width: 180,
      sorter: (a, b) => new Date(a.last_timestamp).getTime() - new Date(b.last_timestamp).getTime(),
      defaultSortOrder: 'descend',
      render: (timestamp: string) => {
        const date = new Date(timestamp);
        return (
          <Space direction="vertical" size={0}>
            <Text style={{ fontSize: 12 }}>
              {date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </Text>
            <Text type="secondary" style={{ fontSize: 11 }}>
              {date.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              })}
            </Text>
          </Space>
        );
      },
    },
    {
      title: 'Table',
      dataIndex: 'table_name_changed',
      key: 'table_name_changed',
      width: 120,
      filters: [
        { text: 'Products', value: 'products' },
        { text: 'Policies', value: 'policies' },
        { text: 'Risks', value: 'risks' },
        { text: 'Objectives', value: 'objectives' },
      ],
      onFilter: (value, record) => record.table_name_changed === value,
      render: (table: string) => (
        <Tag icon={<FileTextOutlined />} color="blue">
          {getTableDisplayName(table)}
        </Tag>
      ),
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      width: 100,
      filters: [
        { text: 'Insert', value: 'insert' },
        { text: 'Update', value: 'update' },
        { text: 'Delete', value: 'delete' },
      ],
      onFilter: (value, record) => record.action === value,
      render: (action: string) => (
        <Tag color={getActionColor(action)}>
          {action.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Record ID',
      dataIndex: 'record_id',
      key: 'record_id',
      width: 120,
      render: (id: string) => (
        <Tooltip title={id}>
          <Text code style={{ fontSize: 11 }}>
            {id.substring(0, 8)}...
          </Text>
        </Tooltip>
      ),
    },
    {
      title: 'Column Changed',
      dataIndex: 'column_name',
      key: 'column_name',
      width: 150,
      render: (column: string | null, record: HistoryEntry) => {
        if (record.action === 'insert') {
          return <Tag color="green">New Record</Tag>;
        } else if (record.action === 'delete') {
          return <Tag color="red">Deleted Record</Tag>;
        }
        return column ? <Text code>{column}</Text> : <Text type="secondary">-</Text>;
      },
    },
    {
      title: 'Data Changes',
      key: 'data_changes',
      width: 300,
      render: (_, record: HistoryEntry) =>
        formatDataChange(record.old_data, record.new_data, record.action),
    },
    {
      title: 'Initial User',
      dataIndex: 'initial_user_email',
      key: 'initial_user_email',
      width: 200,
      render: (email: string | null) => (
        email ? (
          <Space>
            <UserOutlined />
            <Text>{email}</Text>
          </Space>
        ) : (
          <Text type="secondary">-</Text>
        )
      ),
    },
    {
      title: 'Last Modified By',
      dataIndex: 'last_user_email',
      key: 'last_user_email',
      width: 200,
      render: (email: string) => (
        <Space>
          <UserOutlined />
          <Text strong>{email}</Text>
        </Space>
      ),
    },
  ];

  const onClick: MenuProps['onClick'] = (e) => {
    console.log('click ', e);
  };

  // Check if user has permission to access this page
  if (!current_user || !current_user.role_name || (current_user.role_name !== 'super_admin' && current_user.role_name !== 'org_admin')) {
    return (
      <div>
        <HeaderBar />
        <div className={'page-parent'}>
          <Menu onClick={onClick} style={{ width: 256 }} defaultSelectedKeys={['history']} defaultOpenKeys={['history']} mode="inline" items={MenuItems()}/>
          <div className={'page-content'}>
            <Alert
              message="Access Denied"
              description="You do not have permission to access the History Area. Only Super Administrators and Organization Administrators can view audit history."
              type="error"
              showIcon
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <HeaderBar />
      <div className={'page-parent'}>
        <Menu onClick={onClick} style={{ width: 256 }} defaultSelectedKeys={['history']} defaultOpenKeys={['history']} mode="inline" items={MenuItems()}/>
        <div className={'page-content'}>
          <InfoTitle
            title="History Area"
            infoContent="View audit history of all changes made to Products, Policies, Risks, and Objectives"
            className="page-title"
          />
          <Card>
            <div style={{ marginBottom: '24px' }}>
              <Text type="secondary">
                Track all changes made to critical data in the system. {current_user.role_name === 'super_admin'
                  ? 'As a Super Admin, you can view all audit history across the system.'
                  : 'As an Organization Admin, you can view audit history for your organization.'
                }
              </Text>
            </div>

            {/* Quick Filters Section */}
            <div style={{ marginBottom: '16px', padding: '16px', backgroundColor: '#f0f2f5', borderRadius: '4px' }}>
              <Space size="middle" wrap>
                <div>
                  <Text strong style={{ marginRight: '8px' }}>
                    <HistoryOutlined /> Quick Filters:
                  </Text>
                </div>

                <Select
                  style={{ width: 150 }}
                  placeholder="Table"
                  value={tableFilter}
                  onChange={(value) => {
                    setTableFilter(value);
                    fetchHistory(value, actionFilter);
                  }}
                >
                  <Option value="all">All Tables</Option>
                  <Option value="products">Products</Option>
                  <Option value="policies">Policies</Option>
                  <Option value="risks">Risks</Option>
                  <Option value="objectives">Objectives</Option>
                </Select>

                <Select
                  style={{ width: 150 }}
                  placeholder="Action"
                  value={actionFilter}
                  onChange={(value) => {
                    setActionFilter(value);
                    fetchHistory(tableFilter, value);
                  }}
                >
                  <Option value="all">All Actions</Option>
                  <Option value="insert">Insert</Option>
                  <Option value="update">Update</Option>
                  <Option value="delete">Delete</Option>
                </Select>

                <Button
                  type="primary"
                  icon={<ReloadOutlined />}
                  onClick={handleRefresh}
                >
                  Refresh
                </Button>
              </Space>
            </div>

            {/* Legend */}
            <div style={{ marginBottom: '16px' }}>
              <Text>
                <strong>Action Types:</strong>{' '}
                <Tag color="success">INSERT</Tag> - New record created |{' '}
                <Tag color="processing">UPDATE</Tag> - Record modified |{' '}
                <Tag color="error">DELETE</Tag> - Record removed
              </Text>
            </div>

            {/* Results Summary */}
            <div style={{ marginBottom: '16px' }}>
              <Text type="secondary">
                <ClockCircleOutlined /> Showing {historyEntries.length} audit entries
                {(tableFilter !== 'all' || actionFilter !== 'all') && ' (filtered)'}
              </Text>
            </div>

            {loading && historyEntries.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px' }}>
                  <Text>Loading audit history...</Text>
                </div>
              </div>
            ) : (
              <Table<HistoryEntry>
                columns={columns}
                dataSource={historyEntries}
                rowKey="id"
                loading={loading}
                locale={{
                  emptyText: 'No audit history found.'
                }}
                pagination={{
                  pageSize: 20,
                  showSizeChanger: true,
                  pageSizeOptions: ['10', '20', '50', '100'],
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} entries`,
                }}
                scroll={{ x: 1500 }}
                size="small"
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default HistoryAreaPage;