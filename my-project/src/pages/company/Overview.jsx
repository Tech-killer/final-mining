import React from 'react';
import { FileText, Send, UserCheck, Activity, CheckCircle } from 'lucide-react';

const StatCard = ({ label, count, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{label}</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{count}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
            <Icon className="w-6 h-6 text-white" />
        </div>
    </div>
);

const CompanyOverview = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
                <p className="text-slate-500">Welcome back, here's what's happening with your samples.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard label="Draft" count={2} icon={FileText} color="bg-slate-400" />
                <StatCard label="Submitted" count={5} icon={Send} color="bg-blue-500" />
                <StatCard label="Assigned" count={3} icon={UserCheck} color="bg-indigo-500" />
                <StatCard label="In Testing" count={1} icon={Activity} color="bg-amber-500" />
                <StatCard label="Completed" count={12} icon={CheckCircle} color="bg-emerald-500" />
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="font-bold text-slate-800">Recent TRFs</h2>
                    <button className="text-sm text-blue-600 font-medium hover:text-blue-700">View All</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">TRF No</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Sample Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {[
                                { id: 'TRF-2024-001', date: 'Oct 24, 2024', name: 'Coal Sample A', status: 'Completed' },
                                { id: 'TRF-2024-002', date: 'Oct 25, 2024', name: 'Iron Ore Batch 2', status: 'In Testing' },
                                { id: 'TRF-2024-003', date: 'Oct 26, 2024', name: 'Soil Sample X', status: 'Submitted' },
                            ].map((row, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 transition">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{row.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{row.date}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{row.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${row.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                                                row.status === 'In Testing' ? 'bg-amber-100 text-amber-800' :
                                                    'bg-blue-100 text-blue-800'}`}>
                                            {row.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button className="text-slate-400 hover:text-slate-600">View</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default CompanyOverview;
