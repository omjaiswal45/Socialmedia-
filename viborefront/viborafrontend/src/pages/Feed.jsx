import { useEffect, useState, useRef, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import PostCard from "../components/PostCard";
import toast from "react-hot-toast";
import { addUser } from "../features/auth/authSlice";

const SkeletonPost = () => (
  <div className="bg-white rounded-lg shadow p-4 animate-pulse space-y-2">
    <div className="h-6 w-1/3 bg-gray-300 rounded"></div>
    <div className="h-4 w-full bg-gray-300 rounded"></div>
    <div className="h-4 w-5/6 bg-gray-300 rounded"></div>
    <div className="h-40 bg-gray-300 rounded"></div>
  </div>
);

const Feed = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userData = useSelector((state) => state.auth.user);

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(10);
  const loaderRef = useRef();

  // Fetch user profile if not in Redux
  const fetchUser = async () => {
    if (userData) return;
    try {
      const res = await axiosInstance.get("/profile", { withCredentials: true });
      dispatch(addUser(res.data.data));
    } catch (err) {
      if (err?.response?.status === 401) navigate("/login");
      else console.error(err);
    }
  };

  // Fetch posts by page
  const fetchPosts = async (pageNumber = 1) => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(`/feed?page=${pageNumber}&limit=${limit}`, {
        withCredentials: true,
      });
      setPosts((prev) => [...prev, ...res.data.data]);
      setTotalPages(res.data.pagination.pages || 1);
      setPage(res.data.pagination.page || 1);
    } catch (err) {
      toast.error(err?.response?.data || "Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchPosts();
  }, []);

  const handleDeletePost = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  // Infinite scroll observer
  const handleObserver = useCallback(
    (entries) => {
      const target = entries[0];
      if (target.isIntersecting && page < totalPages && !loading) {
        fetchPosts(page + 1);
      }
    },
    [page, totalPages, loading]
  );

  useEffect(() => {
    const option = { root: null, rootMargin: "20px", threshold: 1.0 };
    const observer = new IntersectionObserver(handleObserver, option);
    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => {
      if (loaderRef.current) observer.unobserve(loaderRef.current);
    };
  }, [handleObserver]);

  return (
    <div className="max-w-3xl mx-auto space-y-4 p-4">
      {posts.length
        ? posts.map((post) => (
            <PostCard key={post._id} post={post} onDelete={handleDeletePost} />
          ))
        : !loading && <p className="text-center text-gray-500">No posts available</p>}

      {/* Skeleton loaders */}
      {loading &&
        Array.from({ length: limit }).map((_, idx) => <SkeletonPost key={idx} />)}

      {/* Invisible loader div for intersection observer */}
      <div ref={loaderRef} className="h-1"></div>

      {page >= totalPages && !loading && posts.length > 0 && (
        <p className="text-center text-gray-400 mt-4">
          You have reached the end of the feed
        </p>
      )}
    </div>
  );
};

export default Feed;
