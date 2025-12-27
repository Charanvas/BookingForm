import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  FileText, 
  PlusCircle, 
  Users, 
  Building2, 
  CheckCircle 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen }) => {
  const { user } = useAuth();

  const menuItems = [
    { path: '/', icon: Home, label: 'Dashboard', roles: ['admin', 'user', 'channel_partner'] },
    { path: '/bookings', icon: FileText, label: 'Bookings', roles: ['admin', 'user', 'channel_partner'] },
    { path: '/bookings/new', icon: PlusCircle, label: 'New Booking', roles: ['admin', 'user', 'channel_partner'] },
  ];

  const adminMenuItems = [
    { path: '/admin/users', icon: Users, label: 'User Management', roles: ['admin'] },
    { path: '/admin/properties', icon: Building2, label: 'Properties', roles: ['admin'] },
    { path: '/admin/approvals', icon: CheckCircle, label: 'Approvals', roles: ['admin'] },
  ];

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(user?.role));
  const filteredAdminItems = adminMenuItems.filter(item => item.roles.includes(user?.role));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: -300 }}
          animate={{ x: 0 }}
          exit={{ x: -300 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white shadow-lg overflow-y-auto z-30"
        >
          <nav className="p-4 space-y-2">
            {filteredMenuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            ))}

            {filteredAdminItems.length > 0 && (
              <>
                <div className="pt-4 pb-2">
                  <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Admin
                  </p>
                </div>
                {filteredAdminItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                        isActive
                          ? 'bg-primary-50 text-primary-700 font-semibold'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`
                    }
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </>
            )}
          </nav>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;