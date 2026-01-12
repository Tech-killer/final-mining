import React, { useState } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Home, Users, FileText, BarChart3, Settings } from 'lucide-react';

export default function DashboardLayout({ role = 'admin', userName = 'User' }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const getNavItems = () => {
    const roleItems = {
      admin: [
        { label: 'Dashboard', icon: Home, path: '/dashboard/admin' },
        { label: 'Company Management', icon: Users, path: '/dashboard/admin/companies' },
        { label: 'TRF Submissions', icon: FileText, path: '/dashboard/admin/trf-submissions' },
        { label: 'Reports', icon: BarChart3, path: '/dashboard/admin/reports' },
        { label: 'Settings', icon: Settings, path: '/dashboard/admin/settings' }
      ],
      company: [
        { label: 'Dashboard', icon: Home, path: '/dashboard/company' },
        { label: 'Create TRF Template', icon: FileText, path: '/dashboard/company/create-trf-template' },
        { label: 'My Templates', icon: FileText, path: '/dashboard/company/templates' },
        { label: 'View Submissions', icon: FileText, path: '/dashboard/company/submissions' },
        { label: 'Reports', icon: BarChart3, path: '/dashboard/company/reports' },
        { label: 'Profile', icon: Settings, path: '/dashboard/company/profile' }
      ],
      professor: [
        { label: 'Dashboard', icon: Home, path: '/dashboard/professor' },
        { label: 'Fill TRF', icon: FileText, path: '/dashboard/professor/fill-trf' },
        { label: 'My Submissions', icon: FileText, path: '/dashboard/professor/submissions' },
        { label: 'History', icon: BarChart3, path: '/dashboard/professor/history' },
        { label: 'Settings', icon: Settings, path: '/dashboard/professor/settings' }
      ],
      recipient: [
        { label: 'Dashboard', icon: Home, path: '/dashboard/recipient' },
        { label: 'Fill TRF', icon: FileText, path: '/dashboard/recipient/fill-trf' },
        { label: 'My Submissions', icon: FileText, path: '/dashboard/recipient/submissions' },
        { label: 'History', icon: BarChart3, path: '/dashboard/recipient/history' },
        { label: 'Settings', icon: Settings, path: '/dashboard/recipient/settings' }
      ]
    };

    return roleItems[role] || [];
  };

  const navItems = getNavItems();

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  const isTRFPage = location.pathname.includes('fill-trf');

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('auth_token');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? 'w-64' : 'w-0 md:w-64'
          } bg-slate-900 text-white transition-all duration-300 overflow-hidden fixed md:relative h-full z-40`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-2xl font-bold">DIFI</h1>
          <p className="text-sm text-slate-400 capitalize">{role} Portal</p>
        </div>

        {/* Navigation */}
        <nav className="px-4 py-6 space-y-2 overflow-y-auto h-[calc(100%-120px)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                  }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="absolute bottom-0 w-full p-4 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 transition"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header - Hidden on TRF Page */}
        {!isTRFPage && (
          <header className="bg-white shadow-sm px-4 md:px-8 py-4 flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden text-slate-700"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <div className="flex-1"></div>
          </header>
        )}

        {/* Page Content */}
        <main className={`flex-1 overflow-auto ${isTRFPage ? 'p-0' : 'p-4 md:p-8'}`}>
          <Outlet />
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 md:hidden z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
