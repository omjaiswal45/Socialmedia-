import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import toast from "react-hot-toast";
import Loader from "../components/common/Loader";
import { logoutUser, addUser } from "../features/auth/authSlice";

const Profile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const authUser = useSelector((state) => state.auth.user);

  const [profile, setProfile] = useState(authUser || null);
  const [loading, setLoading] = useState(!authUser);
  const [editMode, setEditMode] = useState(false);
  const [passwordMode, setPasswordMode] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    emailId: "",
    age: "",
    gender: "",
    about: "",
    photoUrl: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
  });

  const [deletePassword, setDeletePassword] = useState("");

  // Fetch profile from backend
  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/profile", { withCredentials: true });
      setProfile(res.data.data);
      setForm(res.data.data);
      dispatch(addUser(res.data.data)); // update Redux on refresh
    } catch (err) {
      toast.error(err.response?.data || "Failed to fetch profile");
      if (err.response?.status === 401) navigate("/login", { replace: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!profile) fetchProfile();
    else setForm(profile);
  }, []);

  if (loading) return <Loader />;

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateProfile = async () => {
    try {
      const allowedFields = [
        "firstName",
        "lastName",
        "emailId",
        "age",
        "about",
        "gender",
        "photoUrl",
      ];
      const payload = {};
      allowedFields.forEach((key) => {
        if (form[key] !== undefined) payload[key] = form[key];
      });

      const res = await axiosInstance.patch("/profile/edit", payload, { withCredentials: true });
      setProfile(res.data.data);
      toast.success(res.data.message);
      setEditMode(false);
      dispatch(addUser(res.data.data)); // update Redux
    } catch (err) {
      toast.error(err.response?.data || "Update failed");
    }
  };

  const handleChangePassword = async () => {
    try {
      const res = await axiosInstance.patch("/profile/password", passwordForm, { withCredentials: true });
      toast.success(res.data.message);
      setPasswordForm({ oldPassword: "", newPassword: "" });
      setPasswordMode(false);
    } catch (err) {
      toast.error(err.response?.data || "Password change failed");
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const res = await axiosInstance.delete("/profile/delete", {
        data: { password: deletePassword },
        withCredentials: true,
      });
      toast.success(res.data.message);

      // Logout and redirect
      dispatch(logoutUser());
      navigate("/login", { replace: true });
    } catch (err) {
      toast.error(err.response?.data || "Delete failed");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
        <img
          src={profile.photoUrl || "https://via.placeholder.com/120"}
          alt="avatar"
          className="w-28 h-28 rounded-full border-2 border-gray-300"
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">{profile.firstName} {profile.lastName}</h2>
            <button
              onClick={() => setEditMode((prev) => !prev)}
              className="text-blue-600 font-semibold hover:underline"
            >
              {editMode ? "Cancel" : "Edit Profile"}
            </button>
          </div>
          <p className="text-gray-600 mt-2">{profile.about || "No bio yet"}</p>
          <div className="flex space-x-6 mt-3 text-gray-500">
            <span>Email: {profile.emailId}</span>
            <span>Age: {profile.age || "N/A"}</span>
            <span>Gender: {profile.gender || "N/A"}</span>
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      {editMode && (
        <div className="bg-white p-6 rounded-lg shadow space-y-4">
          <h3 className="font-semibold text-lg">Edit Profile</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" name="firstName" value={form.firstName} onChange={handleFormChange} placeholder="First Name" className="p-2 border rounded w-full" />
            <input type="text" name="lastName" value={form.lastName} onChange={handleFormChange} placeholder="Last Name" className="p-2 border rounded w-full" />
            <input type="email" name="emailId" value={form.emailId} onChange={handleFormChange} placeholder="Email" className="p-2 border rounded w-full" />
            <input type="number" name="age" value={form.age} onChange={handleFormChange} placeholder="Age" className="p-2 border rounded w-full" />
            <input type="text" name="photoUrl" value={form.photoUrl} onChange={handleFormChange} placeholder="Profile Image URL" className="p-2 border rounded w-full" />

            <select name="gender" value={form.gender} onChange={handleFormChange} className="p-2 border rounded w-full">
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <textarea name="about" value={form.about} onChange={handleFormChange} placeholder="About" className="p-2 border rounded w-full col-span-2" />
          </div>
          <button onClick={handleUpdateProfile} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Save Changes
          </button>
        </div>
      )}

      {/* Change Password */}
      <div className="bg-white p-6 rounded-lg shadow space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-lg">Change Password</h3>
          <button onClick={() => setPasswordMode((prev) => !prev)} className="text-blue-600 font-semibold hover:underline">
            {passwordMode ? "Cancel" : "Change Password"}
          </button>
        </div>
        {passwordMode && (
          <div className="space-y-2">
            <input type="password" name="oldPassword" value={passwordForm.oldPassword} onChange={handlePasswordChange} placeholder="Old Password" className="p-2 border rounded w-full" />
            <input type="password" name="newPassword" value={passwordForm.newPassword} onChange={handlePasswordChange} placeholder="New Password" className="p-2 border rounded w-full" />
            <button onClick={handleChangePassword} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
              Update Password
            </button>
          </div>
        )}
      </div>

      {/* Delete Account */}
      <div className="bg-white p-6 rounded-lg shadow space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-lg text-red-600">Delete Account</h3>
          <button onClick={() => setDeleteMode((prev) => !prev)} className="text-red-600 font-semibold hover:underline">
            {deleteMode ? "Cancel" : "Delete Account"}
          </button>
        </div>
        {deleteMode && (
          <div className="space-y-2">
            <input type="password" placeholder="Enter password to confirm" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} className="p-2 border rounded w-full" />
            <button onClick={handleDeleteAccount} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
              Delete Account
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
