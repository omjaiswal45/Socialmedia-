import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Outlet } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { addUser } from "../features/auth/authSlice";
import Sidebar from "../components/Sidebar";
import Rightbar from "../components/Rightbar";

function MainLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    const fetchUser = async () => {
      if (user) return; // already in Redux

      try {
        const res = await axiosInstance.get("/profile", {
          withCredentials: true, // important for cookie-based session
        });
        dispatch(addUser(res.data.data));
      } catch (err) {
        console.error(err);
        navigate("/login"); // session invalid → go to login
      }
    };

    fetchUser();
  }, [user, dispatch, navigate]);

  // Show loading while fetching user
  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-1/5 bg-white shadow-md">
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        <Outlet /> {/* Feed, Profile, etc. */}
      </div>

      {/* Rightbar */}
      <div className="w-1/4 bg-white shadow-md p-4">
        <Rightbar />
      </div>
    </div>
  );
}

export default MainLayout;
