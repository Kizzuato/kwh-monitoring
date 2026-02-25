import { NavLink } from 'react-router-dom';
import { Home, Info } from 'lucide-react';

const Sidebar = () => {
    const menuItems = [
        { name: 'Dashboard', path: '/', icon: Home },
        { name: 'Info', path: '/pengembang', icon: Info },
    ];

    return (
        <div className="w-64 h-screen bg-[#1c1c1c] text-white flex flex-col border-r border-[#2a2a2a]">
            <div className="p-6">
                <h1 className="text-xl font-bold tracking-wider text-gray-300">logo</h1>
            </div>
            <nav className="flex-1 px-4 space-y-2 mt-4">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${isActive
                                    ? 'bg-[#1e6129] text-white font-medium'
                                    : 'text-gray-400 hover:bg-[#2a2a2a] hover:text-gray-200'
                                }`
                            }
                        >
                            <Icon size={18} />
                            <span className="text-sm">{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </div>
    );
};

export default Sidebar;
