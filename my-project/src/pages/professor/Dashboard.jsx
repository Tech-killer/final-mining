import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../../shared/DashboardLayout';
import FillTRFForm from './FillTRFForm';

const ProfessorOverview = () => (
    <div>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Lab Expert Dashboard</h1>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <h2 className="text-lg font-bold text-blue-800 mb-2">Pending Assignments</h2>
            <p className="text-blue-600">You have 3 new samples waiting for testing.</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-800">My Assignments</h3>
            </div>
            <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">TRF No</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Sample</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Deadline</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Action</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                    {[
                        { id: 'TRF-2024-005', sample: 'Soil Sample B', deadline: '2024-11-01' },
                        { id: 'TRF-2024-008', sample: 'Water Quality Check', deadline: '2024-10-30' },
                    ].map((row, i) => (
                        <tr key={i}>
                            <td className="px-6 py-4 text-sm font-medium text-blue-600">{row.id}</td>
                            <td className="px-6 py-4 text-sm text-slate-900">{row.sample}</td>
                            <td className="px-6 py-4 text-sm text-red-600 font-medium">{row.deadline}</td>
                            <td className="px-6 py-4 text-right">
                                <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">Start Test</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const ProfessorDashboard = () => {
    return (
        <Routes>
            <Route element={<DashboardLayout role="professor" userName="Dr. AK Sharma" />}>
                <Route index element={<ProfessorOverview />} />
                <Route path="fill-trf" element={<FillTRFForm />} />
                <Route path="submissions" element={<div className="p-6"><h2 className="text-2xl font-bold">My Submissions (Coming Soon)</h2></div>} />
                <Route path="history" element={<div className="p-6"><h2 className="text-2xl font-bold">History (Coming Soon)</h2></div>} />
                <Route path="settings" element={<div className="p-6"><h2 className="text-2xl font-bold">Settings (Coming Soon)</h2></div>} />
                <Route path="*" element={<div className="p-6">Page not found</div>} />
            </Route>
        </Routes>
    );
};

export default ProfessorDashboard;
