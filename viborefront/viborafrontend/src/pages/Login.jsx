import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import { addUser } from "../features/auth/authSlice";


const Login = () => {
  const [emailId, setEmailId] = useState("sheetal12@gmail.com");
  const [password, setPassword] = useState("Sheetal@123al");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!emailId || !password) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const res = await axiosInstance.post("/login", { emailId, password });
      console.log("Login Response:", res.data);
      dispatch(addUser(res.data));
      toast.success("Logged in successfully!");
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
      {/* Left side with image cards */}
     {/* Left side with image cards */}
<div className="hidden md:flex w-1/2 items-center justify-center p-10">
  <div className="grid grid-cols-2 gap-6">
    {/* Card 1 */}
    <div className="bg-[#f9f9f9] border border-gray-300 rounded-2xl shadow-lg overflow-hidden">
      <img
        src="https://static.drimify.com/wp-content/uploads/2023/02/diverse-teenage-students-using-digital-smart-mobil-2022-12-17-03-40-08-utc-scaled-1200x600.jpg?110924"
        alt="Social"
        className="w-full h-40 object-cover"
      />
      <div className="p-3">
        <h3 className="font-semibold text-gray-800">Connect with friends</h3>
        <p className="text-sm text-gray-600">Stay updated with your circle</p>
      </div>
    </div>

    {/* Card 2 */}
    <div className="bg-[#f9f9f9] border border-gray-300 rounded-2xl shadow-lg overflow-hidden">
      <img
        src="https://www.shutterstock.com/image-photo/young-biracial-woman-browsing-her-260nw-2433308555.jpg"
        alt="Chat"
        className="w-full h-40 object-cover"
      />
      <div className="p-3">
        <h3 className="font-semibold text-gray-800">Share your moments</h3>
        <p className="text-sm text-gray-600">Post updates & photos</p>
      </div>
    </div>

    {/* Card 3 */}
    <div className="bg-[#f9f9f9] border border-gray-300 rounded-2xl shadow-lg overflow-hidden col-span-2">
      <img
        src="https://familiesforlife.sg/media/getimage?filepath=Article/fe3effad-9f24-41c8-b0be-f7006ad0caa8/SocialMediaConnection_9b4e8355-643c-43fd-b130-7b56f38f3b7f.jpg"
        alt="Community"
        className="w-full h-40 object-cover"
      />
      <div className="p-3">
        <h3 className="font-semibold text-gray-800">Join the community</h3>
        <p className="text-sm text-gray-600">Engage with like-minded people</p>
      </div>
    </div>
  </div>
</div>


      {/* Right side login form */}
      <div className="flex w-full md:w-1/2 items-center justify-center p-8">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl max-w-md w-full p-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
            Welcome Back
          </h2>
          <p className="text-center text-gray-600 mb-8">Login to continue</p>

          <input
            type="email"
            placeholder="Email ID"
            className="w-full mb-4 px-5 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
            value={emailId}
            onChange={(e) => setEmailId(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full mb-4 px-5 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={handleLogin}
            disabled={loading}
            className={`w-full py-3 rounded-xl font-semibold text-white ${
              loading ? "bg-purple-300" : "bg-purple-600 hover:bg-purple-700"
            } transition`}
          >
            {loading ? "Loading..." : "Login"}
          </button>

          <p className="text-center text-gray-600 mt-6">
            New here?{" "}
            <span
              className="text-purple-600 font-medium cursor-pointer hover:underline"
              onClick={() => navigate("/signup")}
            >
              Sign Up
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
