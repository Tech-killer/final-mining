import React from 'react';
import { X, Printer, Download } from 'lucide-react';

const TRFPreview = ({ formData, samples, logoPreview, onClose }) => {
    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPDF = () => {
        alert('PDF download feature coming soon. Use Print to save as PDF.');
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit' 
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 overflow-y-auto print:bg-white print:static">
            <div className="min-h-screen p-4 print:p-0">
                {/* Header Controls - Hidden on Print */}
                <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg print:rounded-none print:shadow-none mb-4 print:mb-0 p-4 print:p-0 sticky top-0 print:static z-10">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl font-bold text-slate-800">TRF Preview</h2>
                        <div className="flex gap-2">
                            <button
                                onClick={handlePrint}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 print:hidden"
                            >
                                <Printer size={18} /> Print
                            </button>
                            <button
                                onClick={handleDownloadPDF}
                                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 print:hidden"
                            >
                                <Download size={18} /> PDF
                            </button>
                            <button
                                onClick={onClose}
                                className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 print:hidden"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Document Content */}
                <div className="max-w-4xl mx-auto bg-white print:bg-white print:shadow-none shadow-lg p-8 print:p-10">
                    {/* Document Header with Logo */}
                    <div className="flex justify-between items-start mb-8 pb-8 border-b-2 border-slate-300">
                        {/* Company Logo */}
                        {logoPreview || formData.company_logo_url ? (
                            <div className="w-32 h-32 print:w-28 print:h-28 border-2 border-slate-300 rounded-lg overflow-hidden">
                                <img
                                    src={logoPreview || formData.company_logo_url}
                                    alt="Company Logo"
                                    className="w-full h-full object-contain p-2"
                                />
                            </div>
                        ) : (
                            <div className="w-32 h-32 print:w-28 print:h-28 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center bg-slate-50">
                                <span className="text-slate-400 text-sm">No Logo</span>
                            </div>
                        )}

                        {/* Company Header */}
                        <div className="flex-1 ml-8">
                            <h1 className="text-3xl font-bold text-blue-600 mb-2">{formData.company_name || 'Company Name'}</h1>
                            <p className="text-lg font-semibold text-slate-700 mb-4">Test Request Form (TRF)</p>
                            
                            {/* Document Numbers */}
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="font-semibold text-slate-700">TRF No:</span>
                                    <span className="ml-2 text-slate-600">{formData.trf_no || 'Auto Generated'}</span>
                                </div>
                                <div>
                                    <span className="font-semibold text-slate-700">Document No:</span>
                                    <span className="ml-2 text-slate-600">{formData.document_no || '-'}</span>
                                </div>
                                <div>
                                    <span className="font-semibold text-slate-700">Issue No:</span>
                                    <span className="ml-2 text-slate-600">{formData.issue_no || '-'}</span>
                                </div>
                                <div>
                                    <span className="font-semibold text-slate-700">Amendment No:</span>
                                    <span className="ml-2 text-slate-600">{formData.amend_no || '-'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Dates Section */}
                    <div className="grid grid-cols-2 gap-4 mb-8 p-4 bg-slate-50 rounded-lg">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">TRF Date</p>
                            <p className="text-sm font-semibold text-slate-800">{formatDate(formData.trf_date)}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Issue Date</p>
                            <p className="text-sm font-semibold text-slate-800">{formatDate(formData.issue_date) || '-'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Sample Received Date</p>
                            <p className="text-sm font-semibold text-slate-800">{formatDate(formData.sample_received_date) || '-'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">Reporting Date</p>
                            <p className="text-sm font-semibold text-slate-800">{formatDate(formData.probable_reporting_date) || '-'}</p>
                        </div>
                    </div>

                    {/* Customer Information */}
                    <div className="mb-8 border-b-2 border-slate-300 pb-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Customer Information</h3>
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Name</p>
                                <p className="text-sm text-slate-800 font-medium">{formData.customer_name || '-'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Email</p>
                                <p className="text-sm text-slate-800 font-medium">{formData.customer_email || '-'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Contact</p>
                                <p className="text-sm text-slate-800 font-medium">{formData.customer_contact || '-'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">City</p>
                                <p className="text-sm text-slate-800 font-medium">{formData.customer_city || '-'}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Address</p>
                                <p className="text-sm text-slate-800 font-medium">{formData.customer_address || '-'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Material Information */}
                    <div className="mb-8 border-b-2 border-slate-300 pb-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Material Information</h3>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="col-span-2">
                                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Material Name</p>
                                <p className="text-sm text-slate-800 font-medium">{formData.material_name || '-'}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Sample Particular</p>
                                <p className="text-sm text-slate-800 font-medium">{formData.sample_particular || '-'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Samples Table */}
                    {samples && samples.length > 0 && (
                        <div className="mb-8 border-b-2 border-slate-300 pb-6">
                            <h3 className="text-lg font-bold text-slate-800 mb-4">Samples Details</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm border-collapse">
                                    <thead>
                                        <tr className="bg-blue-600 text-white">
                                            <th className="border border-slate-300 p-2 text-left font-semibold">#</th>
                                            <th className="border border-slate-300 p-2 text-left font-semibold">Sample ID</th>
                                            <th className="border border-slate-300 p-2 text-left font-semibold">Description</th>
                                            <th className="border border-slate-300 p-2 text-left font-semibold">Quantity</th>
                                            <th className="border border-slate-300 p-2 text-left font-semibold">Unit</th>
                                            <th className="border border-slate-300 p-2 text-left font-semibold">Condition</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {samples.map((sample, index) => (
                                            <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                                                <td className="border border-slate-300 p-2 text-center font-medium">{index + 1}</td>
                                                <td className="border border-slate-300 p-2">{sample.sample_id || '-'}</td>
                                                <td className="border border-slate-300 p-2">{sample.description || '-'}</td>
                                                <td className="border border-slate-300 p-2 text-center">{sample.quantity || '-'}</td>
                                                <td className="border border-slate-300 p-2 text-center">{sample.unit || '-'}</td>
                                                <td className="border border-slate-300 p-2 text-center">{sample.condition || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Testing Requirements */}
                    <div className="mb-8 border-b-2 border-slate-300 pb-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Testing Requirements</h3>
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Test For Conformity</p>
                                <div className="flex gap-6">
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.test_for_conformity === 'Yes'}
                                            disabled
                                            className="w-4 h-4"
                                        />
                                        <span className="text-sm">Yes</span>
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.test_for_conformity === 'No'}
                                            disabled
                                            className="w-4 h-4"
                                        />
                                        <span className="text-sm">No</span>
                                    </label>
                                </div>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Opinion Required</p>
                                <div className="flex gap-6">
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.opinion_required === 'Yes'}
                                            disabled
                                            className="w-4 h-4"
                                        />
                                        <span className="text-sm">Yes</span>
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.opinion_required === 'No'}
                                            disabled
                                            className="w-4 h-4"
                                        />
                                        <span className="text-sm">No</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Status Information */}
                    <div className="mb-8 border-b-2 border-slate-300 pb-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-4">Sample Status</h3>
                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Acceptance Status</p>
                                <p className="text-sm font-semibold text-slate-800 px-3 py-2 bg-slate-100 rounded inline-block">
                                    {formData.sample_acceptance_status || '-'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Remarks Section */}
                    {(formData.remarks || formData.final_remarks) && (
                        <div className="mb-8">
                            <h3 className="text-lg font-bold text-slate-800 mb-4">Remarks & Notes</h3>
                            {formData.remarks && (
                                <div className="mb-4">
                                    <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Remarks</p>
                                    <p className="text-sm text-slate-700 p-3 bg-slate-50 rounded border border-slate-200">
                                        {formData.remarks}
                                    </p>
                                </div>
                            )}
                            {formData.final_remarks && (
                                <div>
                                    <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Final Remarks</p>
                                    <p className="text-sm text-slate-700 p-3 bg-slate-50 rounded border border-slate-200">
                                        {formData.final_remarks}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Footer */}
                    <div className="mt-12 pt-8 border-t-2 border-slate-300 text-center text-xs text-slate-500">
                        <p>This is a preview of Test Request Form (TRF)</p>
                        <p className="mt-2">Printed on: {new Date().toLocaleDateString('en-IN')}</p>
                    </div>
                </div>
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    body {
                        margin: 0;
                        padding: 0;
                        background: white;
                    }
                    .print\\:hidden {
                        display: none !important;
                    }
                    .print\\:bg-white {
                        background-color: white !important;
                    }
                    .print\\:static {
                        position: static !important;
                    }
                    .print\\:rounded-none {
                        border-radius: 0 !important;
                    }
                    .print\\:shadow-none {
                        box-shadow: none !important;
                    }
                    .print\\:p-0 {
                        padding: 0 !important;
                    }
                    .print\\:w-28 {
                        width: 7rem !important;
                    }
                    .print\\:h-28 {
                        height: 7rem !important;
                    }
                    .print\\:mb-0 {
                        margin-bottom: 0 !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default TRFPreview;
