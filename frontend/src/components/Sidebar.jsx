import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Sidebar = () => {
    const { logout } = useAuth();
    return (
        <aside className="w-37
         min-h-screen bg-gray-500 text-black p-5
         border-r border-gray-800 flex flex-col">
            <h1 className="text-2xl font-bold mb-10">
                CodeBase AI
            </h1>

            <nav className="space-y-3">
                <NavLink to="/dashboard"
                    className="block p-3 rounded hover:bg-gray-800">
                    Dashboard
                </NavLink>

                <NavLink to="/repositoryCard"
                    className="block p-3 rounded hover:bg-gray-800">
                    Repositories
                </NavLink>

                <NavLink to="/settings"
                    className="block p-3 rounded hover:bg-gray-800">
                    Settings
                </NavLink>
            </nav>

            <button
                onClick={logout}
                className="mt-10 p-3 text-red-800 hover:text-red-600"
                title="Logout"
            >
               ⇥
            </button>
        </aside>
    );
};

export default Sidebar;
