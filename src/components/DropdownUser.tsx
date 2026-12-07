import { useSelector } from 'react-redux';

const DropdownUser = () => {
  const userName = localStorage.getItem("user_name") || "User Name";
  const userRole = localStorage.getItem("user_role") || "Admin";

  return (
    <div className="relative">
      <div className="flex items-center gap-4">
        <span className="hidden text-right lg:block">
          <span className="block text-xs font-medium text-black">
            {userName}
          </span>
          <span className="block text-xs text-gray-400">
            {userRole}
          </span>
        </span>
      </div>
    </div>
  );
};

export default DropdownUser;
