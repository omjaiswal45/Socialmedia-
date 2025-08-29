import { useEffect, useState } from "react";
import UserCard from "./UserCard";
import axiosInstance from "../api/axiosInstance";
import toast from "react-hot-toast";

function Rightbar() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/connections/suggestions");
      setUsers(res.data);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to load suggestions");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSent = (userId) => {
    setUsers((prev) => prev.filter((u) => u._id !== userId));
  };

  useEffect(() => {
    fetchSuggestions();
  }, []);

  return (
    <div>
      <h2 className="font-semibold text-lg mb-3">People You May Know</h2>
      {loading ? (
        <p>Loading suggestions...</p>
      ) : users.length ? (
        <div className="space-y-3">
          {users.map((user) => (
            <UserCard key={user._id} user={user} onRequestSent={handleRequestSent} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No suggestions available</p>
      )}
    </div>
  );
}

export default Rightbar;
