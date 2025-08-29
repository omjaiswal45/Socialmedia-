import React from "react";
import { FiImage, FiSend } from "react-icons/fi";
import axiosInstance from "../api/axiosInstance";
import toast from "react-hot-toast";


const PostComposer = ({ onCreated }) => {
const [text, setText] = React.useState("");
const [file, setFile] = React.useState(null);
const [loading, setLoading] = React.useState(false);


const handleSubmit = async () => {
if (!text.trim() && !file) return toast.error("Write something or add an image");


const form = new FormData();
form.append("text", text.trim());
if (file) form.append("image", file);


try {
setLoading(true);
const res = await axiosInstance.post("/posts", form, {
headers: { "Content-Type": "multipart/form-data" },
});
toast.success("Posted!");
setText("");
setFile(null);
onCreated && onCreated(res.data?.data);
} catch (e) {
toast.error(e?.response?.data || "Could not create post");
} finally {
setLoading(false);
}
};


return (
<div className="bg-white rounded-2xl shadow p-4">
<textarea
value={text}
onChange={(e) => setText(e.target.value)}
rows={3}
placeholder="What's happening?"
className="w-full resize-none outline-none bg-transparent placeholder:text-gray-400"
/>
<div className="mt-3 flex items-center justify-between">
<label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 cursor-pointer">
<FiImage className="text-lg" />
<span className="text-sm">Add image</span>
<input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
</label>
<button
onClick={handleSubmit}
disabled={loading}
className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white ${
loading ? "bg-gray-300" : "bg-blue-600 hover:bg-blue-700"
}`}
>
<FiSend /> {loading ? "Posting…" : "Post"}
</button>
</div>
</div>
);
};


export default PostComposer;