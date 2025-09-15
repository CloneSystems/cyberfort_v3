import { create } from 'zustand';
import useAuthStore from './useAuthStore';
import { cyberfort_back_end_rest_api } from '../constants/urls';

export interface PendingUser {
  id: string;
  email: string;
  role_name: string;
  organisation_name: string;
  status: string;
  created_at: string;
}

interface AdminAreaState {
  pendingUsers: PendingUser[];
  loading: boolean;
  error: string | null;
  fetchPendingUsers: () => Promise<void>;
  approveUser: (userId: string) => Promise<void>;
  rejectUser: (userId: string) => Promise<void>;
  clearError: () => void;
}

export const useAdminAreaStore = create<AdminAreaState>((set, get) => ({
  pendingUsers: [],
  loading: false,
  error: null,

  fetchPendingUsers: async () => {
    set({ loading: true, error: null });

    try {
      const authHeader = useAuthStore.getState().getAuthHeader();
      if (!authHeader) {
        throw new Error('No access token found');
      }

      const response = await fetch(`${cyberfort_back_end_rest_api}/admin/pending-users`, {
        method: 'GET',
        headers: {
          ...authHeader,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      set({ pendingUsers: data, loading: false });
    } catch (error) {
      console.error('Error fetching pending users:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch pending users',
        loading: false 
      });
    }
  },

  approveUser: async (userId: string) => {
    set({ loading: true, error: null });

    try {
      const authHeader = useAuthStore.getState().getAuthHeader();
      if (!authHeader) {
        throw new Error('No access token found');
      }

      const response = await fetch(`${cyberfort_back_end_rest_api}/admin/approve-user/${userId}`, {
        method: 'POST',
        headers: {
          ...authHeader,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Remove the approved user from the pending list
      const currentUsers = get().pendingUsers;
      set({ 
        pendingUsers: currentUsers.filter(user => user.id !== userId),
        loading: false 
      });
    } catch (error) {
      console.error('Error approving user:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to approve user',
        loading: false 
      });
    }
  },

  rejectUser: async (userId: string) => {
    set({ loading: true, error: null });

    try {
      const authHeader = useAuthStore.getState().getAuthHeader();
      if (!authHeader) {
        throw new Error('No access token found');
      }

      const response = await fetch(`${cyberfort_back_end_rest_api}/admin/reject-user/${userId}`, {
        method: 'POST',
        headers: {
          ...authHeader,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Remove the rejected user from the pending list
      const currentUsers = get().pendingUsers;
      set({ 
        pendingUsers: currentUsers.filter(user => user.id !== userId),
        loading: false 
      });
    } catch (error) {
      console.error('Error rejecting user:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to reject user',
        loading: false 
      });
    }
  },

  clearError: () => set({ error: null }),
}));