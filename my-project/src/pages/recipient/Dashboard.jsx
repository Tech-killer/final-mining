import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../../shared/DashboardLayout';
import FillTRFForm from './FillTRFForm';
import MySubmissions from './MySubmissions';

const RecipientOverview = () => (
    <div>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Recipient Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-slate-500 font-medium text-sm uppercase">Received Reports</h3>
                <p className="text-3xl font-bold mt-2">18</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-slate-500 font-medium text-sm uppercase">Pending Review</h3>
                <p className="text-3xl font-bold mt-2 text-amber-600">3</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-slate-500 font-medium text-sm uppercase">Approved Reports</h3>
                <p className="text-3xl font-bold mt-2 text-green-600">15</p>
            </div>
        </div>
    </div>
);

const RecipientDashboard = () => {
    return (
        <Routes>
            <Route element={<DashboardLayout role="recipient" userName="Recipient User" />}>
                <Route index element={<RecipientOverview />} />
                <Route path="fill-trf" element={<FillTRFForm />} />
                <Route path="submissions" element={<MySubmissions />} />
                <Route path="history" element={<div className="p-6"><h2 className="text-2xl font-bold">History (Coming Soon)</h2></div>} />
                <Route path="settings" element={<div className="p-6"><h2 className="text-2xl font-bold">Settings (Coming Soon)</h2></div>} />
                <Route path="*" element={<div className="p-6">Page not found</div>} />
            </Route>
        </Routes>
    );
};

export default RecipientDashboard;
