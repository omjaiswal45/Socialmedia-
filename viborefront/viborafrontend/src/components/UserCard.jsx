import { useState } from "react";
import Button from "./common/Button";
import axiosInstance from "../api/axiosInstance";
import toast from "react-hot-toast";

function UserCard({ user, onRequestSent }) {
  const [loading, setLoading] = useState(false);

  const handleAddFriend = async () => {
    setLoading(true);
    try {
      await axiosInstance.post(`/connections/${user._id}/request`);
      toast.success(`Friend request sent to ${user.name}`);
      onRequestSent && onRequestSent(user._id);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to send request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg shadow-sm">
      <div>
        <h4 className="font-medium">{user.name}</h4>
        <p className="text-sm text-gray-500">{user.mutual} mutual friends</p>
      </div>
      <Button onClick={handleAddFriend} loading={loading} className="bg-blue-500 hover:bg-blue-600 px-3 py-1 text-white text-sm">
        {loading ? "Sending..." : "Add Friend"}
      </Button>
    </div>
  );
}

export default UserCard;
