import HeaderBar from "../components/HeaderBar.tsx";
import {Input, Menu, notification} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import useUserStore from "../store/useUserStore.ts";
import {useEffect, useState} from "react";
import React from "react";


const UpdatePasswordPage = () => {
    const { current_user, fetchCurrentUser, updateUser } = useUserStore();
    const [newPassword, setNewPassword] = useState("");
    const [loading, setLoading] = useState(false);

    // Initialize notification API
    const [api, contextHolder] = notification.useNotification();

    useEffect(() => {
        // Fetch current user when component mounts
        fetchCurrentUser();
    }, [fetchCurrentUser]);

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNewPassword(e.target.value);
    };

    const handleUpdatePassword = async () => {
        if (!newPassword.trim()) {
            api.error({
                message: 'Password Update Failed',
                description: 'Please enter a new password',
                duration: 4,
            });
            return;
        }

        setLoading(true);
        try {
            // Update only the password, keeping other fields null to not change them
            const success = await updateUser(null, newPassword, null, current_user.id);

            if (success) {
                api.success({
                    message: 'Password Update Success',
                    description: 'Password updated successfully',
                    duration: 4,
                });
                setNewPassword(""); // Clear the input field
            } else {
                api.error({
                    message: 'Password Update Failed',
                    description: 'Failed to update password',
                    duration: 4,
                });
            }
        } catch (error) {
            console.error("Error updating password:", error);
            api.error({
                message: 'Password Update Failed',
                description: 'An error occurred while updating password',
                duration: 4,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Update Password</h3>
                    {/*<iframe src="http://localhost:5173" width="1920px" height="1080px" frameborder="0"></iframe>*/}
                    <div>
                        <h4>{current_user?.email || "Loading..."}</h4>
                        <Input
                            className='standard-input'
                            placeholder="New Password"
                            type="password"
                            value={newPassword}
                            onChange={handlePasswordChange}
                        />
                        <button
                            className="add-button"
                            onClick={handleUpdatePassword}
                            disabled={loading || !newPassword.trim()}
                        >
                            {loading ? "Updating..." : "Update Password"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UpdatePasswordPage;
