import { Link } from "react-router-dom";
import { Home, User, MessageCircle } from "lucide-react";

function Sidebar() {
  return (
    <div className="flex flex-col p-4 space-y-4">
      <Link to="/feed" className="flex items-center space-x-2 hover:text-blue-500">
        <Home size={20} />
        <span>Feed</span>
      </Link>
      <Link to="/profile" className="flex items-center space-x-2 hover:text-blue-500">
        <User size={20} />
        <span>Profile</span>
      </Link>
      <Link to="/messages" className="flex items-center space-x-2 hover:text-blue-500">
        <MessageCircle size={20} />
        <span>Messages</span>
      </Link>
    </div>
  );
}

export default Sidebar;
