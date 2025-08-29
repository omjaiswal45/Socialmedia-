import { useState } from "react";
import Button from "./common/Button";
import axiosInstance from "../api/axiosInstance";
import toast from "react-hot-toast";

function PostCard({ post, onDelete }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    setLoading(true);
    try {
      await axiosInstance.delete(`/post/delete/${post._id}`, { withCredentials: true });
      toast.success("Post deleted successfully!");
      onDelete && onDelete(post._id);
    } catch (e) {
      toast.error(e?.response?.data || "Failed to delete");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md space-y-2">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold">
          {post.userId?.firstName} {post.userId?.lastName}
        </h3>
        <Button
          onClick={handleDelete}
          loading={loading}
          className="text-red-500 bg-red-100 hover:bg-red-200 px-2 py-1 text-sm"
        >
          {loading ? "Deleting..." : "Delete"}
        </Button>
      </div>

      <p className="text-gray-700">{post.content}</p>

      {/* Display images if any */}
      {post.images && post.images.length > 0 && (
        <div className="flex space-x-2 overflow-x-auto mt-2">
          {post.images.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt="post"
              className="w-24 h-24 object-cover rounded"
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default PostCard;
