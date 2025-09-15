import React, { useEffect } from 'react';
import { Table, Radio, message, Space, Card, Typography, Tag, Spin, Alert, Menu, MenuProps } from 'antd';
import { UserOutlined, TeamOutlined } from '@ant-design/icons';
import { useAdminAreaStore, User } from '../store/adminAreaStore';
import useAuthStore from '../store/useAuthStore';
import useUserStore from '../store/useUserStore';
import type { ColumnsType } from 'antd/es/table';
import HeaderBar from '../components/HeaderBar';
import { MenuItems } from '../constants/menuItems';
import InfoTitle from '../components/InfoTitle';

const { Title, Text } = Typography;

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

  const columns: ColumnsType<User> = [
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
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
                dataSource={users}
                rowKey="id"
                loading={loading}
                locale={{
                  emptyText: 'No users found.'
                }}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} users`,
                }}
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminAreaPage;