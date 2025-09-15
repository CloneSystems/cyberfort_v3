import React, { useEffect, useState, useMemo } from 'react';
import { Table, Radio, message, Space, Card, Typography, Tag, Spin, Alert, Menu, MenuProps, Input, Select, Button } from 'antd';
import { UserOutlined, TeamOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { useAdminAreaStore, User } from '../store/adminAreaStore';
import useAuthStore from '../store/useAuthStore';
import useUserStore from '../store/useUserStore';
import type { ColumnsType } from 'antd/es/table';
import type { FilterDropdownProps } from 'antd/es/table/interface';
import HeaderBar from '../components/HeaderBar';
import { MenuItems } from '../constants/menuItems';
import InfoTitle from '../components/InfoTitle';

const { Title, Text } = Typography;
const { Option } = Select;

const AdminAreaPage: React.FC = () => {
  const {
    users,
    loading,
    error,
    fetchAllUsers,
    updateUserStatus,
    clearError
  } = useAdminAreaStore();

  const { user } = useAuthStore();
  const { current_user, fetchCurrentUser } = useUserStore();

  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [orgFilter, setOrgFilter] = useState<string>('all');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    // Fetch current user data if not already loaded
    if (!current_user || !current_user.role_name) {
      fetchCurrentUser();
    }
    // Fetch all users instead of just pending
    fetchAllUsers();
  }, [fetchAllUsers, fetchCurrentUser]);

  useEffect(() => {
    if (error) {
      message.error(error);
      clearError();
    }
  }, [error, clearError]);

  const handleStatusChange = async (userId: string, newStatus: string) => {
    try {
      await updateUserStatus(userId, newStatus);
      message.success(`User status updated to ${newStatus}`);
    } catch (err) {
      message.error('Failed to update user status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending_approval':
        return 'warning';
      case 'inactive':
        return 'default';
      default:
        return 'default';
    }
  };

  // Get unique organizations for filter
  const organizations = useMemo(() => {
    const orgs = [...new Set(users.map(u => u.organisation_name))];
    return orgs.sort();
  }, [users]);

  // Get unique roles for filter
  const roles = useMemo(() => {
    const roleSet = [...new Set(users.map(u => u.role_name))];
    return roleSet.sort();
  }, [users]);

  // Filter users based on selected filters
  const filteredUsers = useMemo(() => {
    let filtered = [...users];

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(u => u.status === statusFilter);
    }

    // Role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(u => u.role_name === roleFilter);
    }

    // Organization filter
    if (orgFilter !== 'all') {
      filtered = filtered.filter(u => u.organisation_name === orgFilter);
    }

    // Search filter (email)
    if (searchText) {
      filtered = filtered.filter(u =>
        u.email.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    return filtered;
  }, [users, statusFilter, roleFilter, orgFilter, searchText]);

  const handleReset = () => {
    setStatusFilter('all');
    setRoleFilter('all');
    setOrgFilter('all');
    setSearchText('');
  };

  const handleRefresh = () => {
    fetchAllUsers();
    message.info('Refreshing user list...');
  };

  const columns: ColumnsType<User> = [
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      sorter: (a, b) => a.email.localeCompare(b.email),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: FilterDropdownProps) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder="Search email"
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{ marginBottom: 8, display: 'block' }}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Search
            </Button>
            <Button onClick={() => clearFilters && clearFilters()} size="small" style={{ width: 90 }}>
              Reset
            </Button>
          </Space>
        </div>
      ),
      filterIcon: (filtered) => <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />,
      onFilter: (value, record) => record.email.toLowerCase().includes(value.toString().toLowerCase()),
      render: (email: string) => (
        <Space>
          <UserOutlined />
          <Text strong>{email}</Text>
        </Space>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role_name',
      key: 'role_name',
      filters: [
        { text: 'Super Admin', value: 'super_admin' },
        { text: 'Organization Admin', value: 'org_admin' },
        { text: 'Organization User', value: 'org_user' },
      ],
      onFilter: (value, record) => record.role_name === value,
      render: (role: string) => {
        let color = 'blue';
        let displayText = role;

        switch(role) {
          case 'super_admin':
            color = 'red';
            displayText = 'Super Admin';
            break;
          case 'org_admin':
            color = 'orange';
            displayText = 'Organization Admin';
            break;
          case 'org_user':
            color = 'blue';
            displayText = 'Organization User';
            break;
        }

        return <Tag color={color}>{displayText}</Tag>;
      },
    },
    {
      title: 'Organization',
      dataIndex: 'organisation_name',
      key: 'organisation_name',
      filters: organizations.map(org => ({ text: org, value: org })),
      onFilter: (value, record) => record.organisation_name === value,
      sorter: (a, b) => a.organisation_name.localeCompare(b.organisation_name),
      render: (org: string) => (
        <Space>
          <TeamOutlined />
          <Text>{org}</Text>
        </Space>
      ),
    },
    {
      title: 'Current Status',
      dataIndex: 'status',
      key: 'current_status',
      filters: [
        { text: 'Pending Approval', value: 'pending_approval' },
        { text: 'Active', value: 'active' },
        { text: 'Inactive', value: 'inactive' },
      ],
      onFilter: (value, record) => record.status === value,
      render: (status: string) => {
        let displayText = status;
        switch(status) {
          case 'pending_approval':
            displayText = 'Pending Approval';
            break;
          case 'active':
            displayText = 'Active';
            break;
          case 'inactive':
            displayText = 'Inactive';
            break;
        }
        return <Tag color={getStatusColor(status)}>{displayText}</Tag>;
      },
    },
    {
      title: 'Status Control',
      key: 'status_control',
      render: (_, record: User) => {
        // Don't allow changing status for super_admin
        if (record.role_name === 'super_admin') {
          return <Text type="secondary">Protected</Text>;
        }

        // Don't allow org_admin to change status of users from other organizations
        if (current_user?.role_name === 'org_admin' &&
            record.organisation_name !== current_user?.organisation_name) {
          return <Text type="secondary">No Permission</Text>;
        }

        return (
          <Radio.Group
            value={record.status}
            onChange={(e) => handleStatusChange(record.id, e.target.value)}
            disabled={loading}
          >
            <Radio.Button value="pending_approval">Pending</Radio.Button>
            <Radio.Button value="active">Active</Radio.Button>
            <Radio.Button value="inactive">Inactive</Radio.Button>
          </Radio.Group>
        );
      },
    },
    {
      title: 'Registration Date',
      dataIndex: 'created_at',
      key: 'created_at',
      sorter: (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      render: (date: string) => {
        const formattedDate = new Date(date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        return <Text type="secondary">{formattedDate}</Text>;
      },
    },
  ];

  const onClick: MenuProps['onClick'] = (e) => {
    console.log('click ', e);
  };

  // Check if user has permission to access this page using current_user from useUserStore
  if (!current_user || !current_user.role_name || (current_user.role_name !== 'super_admin' && current_user.role_name !== 'org_admin')) {
    return (
      <div>
        <HeaderBar />
        <div className={'page-parent'}>
          <Menu onClick={onClick} style={{ width: 256 }} defaultSelectedKeys={['admin']} defaultOpenKeys={['admin']} mode="inline" items={MenuItems()}/>
          <div className={'page-content'}>
            <Alert
              message="Access Denied"
              description="You do not have permission to access the Admin Area. Only Super Administrators and Organization Administrators can view this page."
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
        <Menu onClick={onClick} style={{ width: 256 }} defaultSelectedKeys={['admin']} defaultOpenKeys={['admin']} mode="inline" items={MenuItems()}/>
        <div className={'page-content'}>
          <InfoTitle
            title="Admin Area"
            infoContent="Manage user account approvals and organizational settings"
            className="page-title"
          />
          <Card>
            <div style={{ marginBottom: '24px' }}>
              <Text type="secondary">
                Manage user account status. {current_user.role_name === 'super_admin'
                  ? 'As a Super Admin, you can manage users from all organizations.'
                  : 'As an Organization Admin, you can manage users from your organization.'
                }
              </Text>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <Text>
                <strong>Status Guide:</strong>{' '}
                <Tag color="warning">Pending Approval</Tag> - New registrations awaiting approval |{' '}
                <Tag color="success">Active</Tag> - Approved users with access |{' '}
                <Tag color="default">Inactive</Tag> - Rejected or deactivated users
              </Text>
            </div>

            {/* Quick Filters Section */}
            <div style={{ marginBottom: '16px', padding: '16px', backgroundColor: '#f0f2f5', borderRadius: '4px' }}>
              <Space size="middle" wrap>
                <div>
                  <Text strong style={{ marginRight: '8px' }}>Quick Filters:</Text>
                </div>
                <Select
                  style={{ width: 150 }}
                  placeholder="Status"
                  value={statusFilter}
                  onChange={setStatusFilter}
                >
                  <Option value="all">All Status</Option>
                  <Option value="pending_approval">Pending</Option>
                  <Option value="active">Active</Option>
                  <Option value="inactive">Inactive</Option>
                </Select>

                <Select
                  style={{ width: 180 }}
                  placeholder="Role"
                  value={roleFilter}
                  onChange={setRoleFilter}
                >
                  <Option value="all">All Roles</Option>
                  <Option value="super_admin">Super Admin</Option>
                  <Option value="org_admin">Organization Admin</Option>
                  <Option value="org_user">Organization User</Option>
                </Select>

                {organizations.length > 0 && (
                  <Select
                    style={{ width: 200 }}
                    placeholder="Organization"
                    value={orgFilter}
                    onChange={setOrgFilter}
                  >
                    <Option value="all">All Organizations</Option>
                    {organizations.map(org => (
                      <Option key={org} value={org}>{org}</Option>
                    ))}
                  </Select>
                )}

                <Input
                  placeholder="Search by email"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  prefix={<SearchOutlined />}
                  style={{ width: 200 }}
                  allowClear
                />

                <Button onClick={handleReset}>Clear Filters</Button>
                <Button
                  type="primary"
                  icon={<ReloadOutlined />}
                  onClick={handleRefresh}
                >
                  Refresh
                </Button>
              </Space>
            </div>

            {/* Results Summary */}
            <div style={{ marginBottom: '16px' }}>
              <Text type="secondary">
                Showing {filteredUsers.length} of {users.length} users
                {(statusFilter !== 'all' || roleFilter !== 'all' || orgFilter !== 'all' || searchText) &&
                  ' (filtered)'}
              </Text>
            </div>

            {loading && users.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px' }}>
                  <Text>Loading users...</Text>
                </div>
              </div>
            ) : (
              <Table<User>
                columns={columns}
                dataSource={filteredUsers}
                rowKey="id"
                loading={loading}
                locale={{
                  emptyText: searchText || statusFilter !== 'all' || roleFilter !== 'all' || orgFilter !== 'all'
                    ? 'No users match the selected filters.'
                    : 'No users found.'
                }}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  pageSizeOptions: ['5', '10', '20', '50'],
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} users`,
                }}
                scroll={{ x: 1200 }}
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminAreaPage;