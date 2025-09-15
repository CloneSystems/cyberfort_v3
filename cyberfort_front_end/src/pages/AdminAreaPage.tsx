import React, { useEffect } from 'react';
import { Table, Button, message, Space, Card, Typography, Tag, Spin, Alert, Menu, MenuProps } from 'antd';
import { CheckOutlined, CloseOutlined, UserOutlined, TeamOutlined } from '@ant-design/icons';
import { useAdminAreaStore } from '../store/adminAreaStore';
import useAuthStore from '../store/useAuthStore';
import useUserStore from '../store/useUserStore';
import type { ColumnsType } from 'antd/es/table';
import type { PendingUser } from '../store/adminAreaStore';
import HeaderBar from '../components/HeaderBar';
import { MenuItems } from '../constants/menuItems';
import InfoTitle from '../components/InfoTitle';

const { Title, Text } = Typography;

const AdminAreaPage: React.FC = () => {
  const {
    pendingUsers,
    loading,
    error,
    fetchPendingUsers,
    approveUser,
    rejectUser,
    clearError
  } = useAdminAreaStore();

  const { user } = useAuthStore();
  const { current_user, fetchCurrentUser } = useUserStore();

  useEffect(() => {
    // Fetch current user data if not already loaded
    if (!current_user || !current_user.role_name) {
      fetchCurrentUser();
    }
    fetchPendingUsers();
  }, [fetchPendingUsers, fetchCurrentUser]);

  useEffect(() => {
    if (error) {
      message.error(error);
      clearError();
    }
  }, [error, clearError]);

  const handleApprove = async (userId: string, email: string) => {
    try {
      await approveUser(userId);
      message.success(`User ${email} has been approved successfully`);
    } catch (err) {
      message.error('Failed to approve user');
    }
  };

  const handleReject = async (userId: string, email: string) => {
    try {
      await rejectUser(userId);
      message.success(`User ${email} has been rejected`);
    } catch (err) {
      message.error('Failed to reject user');
    }
  };

  const columns: ColumnsType<PendingUser> = [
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
      render: (role: string) => (
        <Tag color={role === 'org_admin' ? 'orange' : 'blue'}>
          {role === 'org_admin' ? 'Organization Admin' : 'Organization User'}
        </Tag>
      ),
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
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color="warning">Pending Approval</Tag>
      ),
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
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record: PendingUser) => (
        <Space>
          <Button
            type="primary"
            icon={<CheckOutlined />}
            size="small"
            onClick={() => handleApprove(record.id, record.email)}
            loading={loading}
          >
            Approve
          </Button>
          <Button
            danger
            icon={<CloseOutlined />}
            size="small"
            onClick={() => handleReject(record.id, record.email)}
            loading={loading}
          >
            Reject
          </Button>
        </Space>
      ),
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
                Manage user account approvals. {current_user.role_name === 'super_admin'
                  ? 'As a Super Admin, you can approve users from all organizations.'
                  : 'As an Organization Admin, you can approve users from your organization.'
                }
              </Text>
            </div>

            {loading && pendingUsers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px' }}>
                  <Text>Loading pending users...</Text>
                </div>
              </div>
            ) : (
              <Table<PendingUser>
                columns={columns}
                dataSource={pendingUsers}
                rowKey="id"
                loading={loading}
                locale={{
                  emptyText: 'No pending user approvals at this time.'
                }}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} pending users`,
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