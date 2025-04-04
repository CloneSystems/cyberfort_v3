import {create} from 'zustand';
import useAuthStore from "./useAuthStore.ts";

export interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    is_active: boolean;
}

export interface UseUserStore {
    //variables
    current_user: User;
    users: User[];
    loading: boolean;
    error: string | null;
    //functions
    fetchCurrentUser: () => Promise<boolean>;
    fetchUsers: () => Promise<boolean>;
}

const useUserStore = create<UseUserStore>(set => ({
    //variables
    current_user: {} as User,
    users: [],
    loading: false,
    error: null,

    fetchCurrentUser: async () => {
        set({ loading: true, error: null });
        const payload = JSON.stringify({...useAuthStore.getState().user})
        console.log('Request payload:', payload);
        console.log(useAuthStore.getState().getAuthHeader())
        try{
            const response = await fetch('http://localhost:8000/users/get_current_user_by_email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });
            if (!response.ok) {
                return false
            }
            const data = await response.json();
            set({current_user: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching user:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch user',
                loading: false
            });
            return false;
        }
    },

    fetchUsers: async () => {
        set({ loading: true, error: null });
        try{
            const response = await fetch('http://localhost:8000/users', {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false
            }
            const data = await response.json();
            set({users: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching users:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch users',
                loading: false
            });
            return false;
        }
    }

}));

export default useUserStore;
