import { useAuth } from "../context/AuthContext";

const Navbar = ({ onConnect }) => {
    const { user } = useAuth();
    return (
        <header className="flex justify-between items-center p-5 border-b">

            <h2 className="text-xl font-semibold">
                Dashboard
            </h2>

            <div className="flex items-center gap-4">

                <button
                    onClick={onConnect}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                >
                    + Connect Repository
                </button>

                <span className="font-bold text-white px-4 py-2 rounded-lg">
                    {user?.username}
                </span>

            </div>
        </header>
    );
};

export default Navbar;