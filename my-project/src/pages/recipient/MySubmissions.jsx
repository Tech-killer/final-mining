import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Calendar, User, Search, Edit, Eye, Filter, ArrowRight, Download, FileSpreadsheet, FileJson, Printer, MoreVertical, Plus } from 'lucide-react';
import TRFFormPreview from '../../component/TRFFormPreview';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://difi-lims.com/Harsh/backend';

const MySubmissions = () => {
    const navigate = useNavigate();
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // For Preview Modal
    const [showPreview, setShowPreview] = useState(false);
    const [previewData, setPreviewData] = useState(null);
    const [previewSamples, setPreviewSamples] = useState([]);
    const [previewLoading, setPreviewLoading] = useState(false);

    // For automatic printing after load
    const [autoPrint, setAutoPrint] = useState(false);

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const fetchSubmissions = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/fetch_trf.php?action=get_all`);
            const data = await response.json();

            if (data.status === 'success') {
                setSubmissions(data.data);
            } else {
                setSubmissions([]);
                if (data.message && data.message !== 'No TRFs found') {
                    setError(data.message);
                }
            }
        } catch (err) {
            setError('Failed to load submissions: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (id) => {
        navigate(`/recipient/fill-trf?id=${id}`);
    };

    const handlePreview = async (trf, shouldPrint = false) => {
        try {
            setPreviewLoading(true);
            setAutoPrint(shouldPrint);
            const response = await fetch(`${API_BASE_URL}/fetch_trf.php?action=get&id=${trf.trf_id}`);
            const data = await response.json();

            if (data.status === 'success') {
                setPreviewData(data.trf_data);
                setPreviewSamples(data.samples || []);
                setShowPreview(true);
            } else {
                alert('Failed to load details');
            }
        } catch (err) {
            console.error(err);
            alert('Error loading preview');
        } finally {
            setPreviewLoading(false);
        }
    };

    const handleExportCSV = () => {
        if (!filteredSubmissions.length) return;

        const headers = ['TRF No', 'Customer Name', 'Date', 'Location', 'Status'];
        const csvContent = [
            headers.join(','),
            ...filteredSubmissions.map(row => [
                row.trf_no,
                `"${row.customer_name}"`,
                row.trf_date,
                `"${row.city}, ${row.state}"`,
                'Submitted'
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `trf_submissions_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    const handleExportJSON = () => {
        if (!filteredSubmissions.length) return;
        const jsonString = `data:text/json;chatset=utf-8,${encodeURIComponent(JSON.stringify(filteredSubmissions, null, 2))}`;
        const link = document.createElement('a');
        link.href = jsonString;
        link.download = `trf_data_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    };

    // Filter logic
    const filteredSubmissions = submissions.filter(item =>
        item.trf_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.customer_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 max-w-7xl mx-auto min-h-screen">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">My Submissions</h1>
                    <p className="text-slate-500 mt-1">Track, manage, and export your Test Requisition Forms</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate('/recipient/fill-trf')}
                        className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-600/20"
                    >
                        <Plus size={20} /> New TRF
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <FileText size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">Total Submissions</p>
                        <h3 className="text-2xl font-bold text-slate-900">{submissions.length}</h3>
                    </div>
                </div>
            </div>

            {/* Search & Actions Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row gap-4 justify-between items-center">
                <div className="relative flex-1 w-full lg:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search TRF No. or Customer..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                </div>

                <div className="flex items-center gap-2 w-full lg:w-auto justify-end">
                    <span className="text-sm font-semibold text-slate-500 mr-2">Download Data:</span>
                    <button
                        onClick={handleExportCSV}
                        className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg hover:bg-green-50 hover:text-green-700 hover:border-green-200 text-slate-600 font-medium transition-all"
                        title="Download CSV"
                    >
                        <FileSpreadsheet size={18} /> CSV
                    </button>
                    <button
                        onClick={handleExportJSON}
                        className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200 text-slate-600 font-medium transition-all"
                        title="Download JSON"
                    >
                        <FileJson size={18} /> JSON
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-slate-500">
                        <div className="animate-spin text-blue-500 mb-2 text-2xl">⏳</div>
                        Loading submissions...
                    </div>
                ) : filteredSubmissions.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4 text-slate-400">
                            <FileText size={32} />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-1">No Submissions Found</h3>
                        <p className="text-slate-500 mb-6">Create a new TRF to get started.</p>
                        <button
                            onClick={() => navigate('/recipient/fill-trf')}
                            className="inline-flex items-center gap-2 text-blue-600 font-medium hover:underline"
                        >
                            Create TRF <ArrowRight size={16} />
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold">
                                    <th className="px-6 py-4">TRF No.</th>
                                    <th className="px-6 py-4">Customer</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredSubmissions.map((trf) => (
                                    <tr key={trf.trf_id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-slate-900">{trf.trf_no}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold border border-blue-200">
                                                    {trf.customer_name?.charAt(0)}
                                                </div>
                                                <span className="text-slate-700 font-medium">{trf.customer_name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">
                                            <div className="flex items-center gap-1.5 text-sm">
                                                <Calendar size={14} className="text-slate-400" />
                                                {trf.trf_date}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
                                                Submitted
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 text-slate-400">
                                                <button
                                                    onClick={() => handlePreview(trf, true)}
                                                    className="flex items-center gap-1 px-2 py-1.5 hover:bg-slate-100 text-slate-600 rounded-md transition-colors text-xs font-medium border border-transparent hover:border-slate-200"
                                                    title="Download PDF / Print"
                                                >
                                                    <Printer size={14} /> PDF
                                                </button>
                                                <button
                                                    onClick={() => handlePreview(trf, false)}
                                                    className="flex items-center gap-1 px-2 py-1.5 hover:bg-blue-50 text-blue-600 rounded-md transition-colors text-xs font-medium border border-transparent hover:border-blue-100"
                                                    title="View Form"
                                                >
                                                    <Eye size={14} /> View
                                                </button>
                                                <button
                                                    onClick={() => handleEdit(trf.trf_id)}
                                                    className="flex items-center gap-1 px-2 py-1.5 hover:bg-indigo-50 text-indigo-600 rounded-md transition-colors text-xs font-medium border border-transparent hover:border-indigo-100"
                                                    title="Edit Data"
                                                >
                                                    <Edit size={14} /> Edit
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Preview Modal */}
            {showPreview && previewData && (
                <TRFFormPreview
                    formData={previewData}
                    samples={previewSamples}
                    onClose={() => setShowPreview(false)}
                    autoPrint={autoPrint}
                />
            )}

            {/* Loading Overlay for Preview */}
            {previewLoading && (
                <div className="fixed inset-0 bg-white/50 z-[60] flex items-center justify-center">
                    <div className="animate-spin text-blue-600 text-3xl">⏳</div>
                </div>
            )}
        </div>
    );
};

export default MySubmissions;
