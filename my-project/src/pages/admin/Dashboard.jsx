import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../../shared/DashboardLayout';
import CreateCompany from './CreateCompany';

const AdminOverview = () => (
    <div>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Admin Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-slate-500 font-medium text-sm uppercase">Total TRFs</h3>
                <p className="text-3xl font-bold mt-2">124</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-slate-500 font-medium text-sm uppercase">Pending Allocation</h3>
                <p className="text-3xl font-bold mt-2 text-amber-600">12</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-slate-500 font-medium text-sm uppercase">Active Experts</h3>
                <p className="text-3xl font-bold mt-2 text-blue-600">8</p>
            </div>
        </div>
    </div>
);

const AdminDashboard = () => {
    return (
        <Routes>
            <Route element={<DashboardLayout role="admin" userName="Admin User" />}>
                <Route index element={<AdminOverview />} />
                <Route path="companies" element={<CreateCompany />} />
                <Route path="trf-submissions" element={<div className="p-6"><h2 className="text-2xl font-bold">TRF Submissions Review (Coming Soon)</h2></div>} />
                <Route path="reports" element={<div className="p-6"><h2 className="text-2xl font-bold">Reports (Coming Soon)</h2></div>} />
                <Route path="settings" element={<div className="p-6"><h2 className="text-2xl font-bold">Settings (Coming Soon)</h2></div>} />
                <Route path="*" element={<div className="p-6">Page not found</div>} />
            </Route>
        </Routes>
    );
};

export default AdminDashboard;
