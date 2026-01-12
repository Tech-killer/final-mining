import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Trash2, Save, Eye, AlertCircle, Printer, Image } from 'lucide-react';
import TRFFormPreview from '../../component/TRFFormPreview';

const FillTRFForm = () => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://difi-lims.com/Harsh/backend';
    const API_ENDPOINT = `${API_BASE_URL}/trf.php`;

    // --- State & Helpers ---
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPreview, setShowPreview] = useState(false);

    const createEmptySample = useCallback((id = null) => ({
        trf_sample_id: id || Date.now() + Math.random(),
        sample_details: '',
        inspection_place: '',
        date_of_sampling: new Date().toISOString().split('T')[0],
        material_name: '',
        quantity_of_sample: '',
        quantity_unit: 'gm',
        particle_size: '',
        sample_condition: 'Satisfactory',
        sample_identification: '',
        sample_to_be_returned: 'Yes',
        testing_particulars: '',
        test_method: '',
        test_parameter: '',
        sample_code_no: ''
    }), []);

    const [formData, setFormData] = useState({
        // Document Metadata
        document_no: '',
        issue_no: '',
        issue_date: '',
        amend_no: '',
        amend_date: '',

        // TRF Header
        trf_no: '',
        trf_date: new Date().toISOString().split('T')[0],
        sample_particulars: '',

        // Customer Details
        customer_name: '',
        customer_address: '',
        landmark: '',
        area: '',
        city: '',
        state: '',
        pincode: '',
        customer_contact_no: '',
        customer_alternate_no: '',
        customer_email_id: '',

        // Sample Info
        material_name: '',
        no_of_samples: 0,

        // Requirements
        conformity: '',
        interpretation: '',
        remarks: '',

        // Sample Tracking
        sample_accepted: '',
        sample_rejected: '',
        date_of_trf: new Date().toISOString().split('T')[0],
        probable_date_of_reporting: '',
        remarks_if_any: '',
        sample_code_numbers: '',
        // Lab Use
        sample_accepted_by: '',
        // Internal
        trf_id: null
    });

    const [samples, setSamples] = useState([createEmptySample()]);
    const [scopeData, setScopeData] = useState([]);
    const materials = React.useMemo(() => [...new Set(scopeData.map(item => item.material_name))], [scopeData]);

    useEffect(() => {
        const fetchScopeData = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/scope_of_material.php?action=get_all`);
                const data = await response.json();
                if (data.status === 'success') setScopeData(data.data);
            } catch (err) { console.error('Error loading scope:', err); }
        };
        fetchScopeData();
        generateTRFNo();
    }, []);

    const generateTRFNo = async () => {
        try {
            const response = await fetch(`${API_ENDPOINT}?action=generate_trf_no&user_id=1`);
            const data = await response.json();
            if (data.status === 'success') {
                setFormData(prev => ({ ...prev, trf_no: data.trf_no }));
            }
        } catch (e) { console.error("Auto-gen TRF No failed"); }
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSampleChange = (index, field, value) => {
        setSamples(prev => {
            const next = [...prev];
            next[index] = { ...next[index], [field]: value };
            return next;
        });
    };
    const addSample = () => setSamples(prev => [...prev, createEmptySample()]);
    const removeSample = (index) => setSamples(prev => prev.filter((_, i) => i !== index));

    useEffect(() => {
        setFormData(f => ({ ...f, no_of_samples: samples.length }));
    }, [samples.length]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess(''); setLoading(true);

        if (!formData.customer_name) { setError('Customer Name Required'); setLoading(false); return; }

        try {
            const submitData = { ...formData, user_id: 1, samples_data: samples };
            const res = await fetch(`${API_ENDPOINT}?action=save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(submitData)
            });
            const data = await res.json();
            if (data.status === 'success') {
                setSuccess(`TRF Saved! ID: ${data.id || data.trf_id}`);
                setTimeout(() => setSuccess(''), 3000);
            } else {
                setError(data.message || 'Save failed');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Styling Helpers
    const Label = ({ children }) => <span className="font-bold text-xs uppercase text-slate-700 block mb-1">{children}</span>;
    const Input = (props) => <input {...props} className="w-full border-b border-slate-400 bg-transparent px-1 py-1 text-sm outline-none focus:border-blue-500 focus:bg-blue-50/20 transition-colors placeholder:text-slate-300" />;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-1 font-sans text-slate-800">
            {/* Header with Document Metadata */}
            <div className="max-w-full mx-auto mb-0.5 px-1">
                <div className="flex justify-between items-center gap-1 mb-0.5">
                    <div>
                        <h1 className="text-lg font-bold text-slate-900 leading-tight">Test Requisition Form (TRF)</h1>
                        <p className="text-slate-600 text-[10px] mt-0 leading-tight">Professional Laboratory Testing Request</p>
                    </div>
                    <div className="grid grid-cols-5 gap-1 text-[10px]">
                        <div>
                            <label className="block font-bold text-slate-700 mb-0">Document No.</label>
                            <input type="text" name="document_no" value={formData.document_no} onChange={handleFormChange} className="w-full px-1 py-0 border border-slate-300 rounded text-[10px] h-5" />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 mb-0">Issue No.</label>
                            <input type="text" name="issue_no" value={formData.issue_no} onChange={handleFormChange} className="w-full px-1 py-0 border border-slate-300 rounded text-[10px] h-5" />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 mb-0">Issue Date</label>
                            <input type="date" name="issue_date" value={formData.issue_date} onChange={handleFormChange} className="w-full px-1 py-0 border border-slate-300 rounded text-[10px] h-5" />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 mb-0">Amend No.</label>
                            <input type="text" name="amend_no" value={formData.amend_no} onChange={handleFormChange} className="w-full px-1 py-0 border border-slate-300 rounded text-[10px] h-5" />
                        </div>
                        <div>
                            <label className="block font-bold text-slate-700 mb-0">Amend Date</label>
                            <input type="date" name="amend_date" value={formData.amend_date} onChange={handleFormChange} className="w-full px-1 py-0 border border-slate-300 rounded text-[10px] h-5" />
                        </div>
                    </div>
                </div>
                {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2"><span className="text-lg">✓</span>{success}</div>}
                {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1"><AlertCircle size={16} /> {error}</div>}
            </div>

            {/* Main Form Container */}
            <div className="max-w-full mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
                {/* Form Sections */}
                <form onSubmit={handleSubmit} className="p-4 lg:p-6">
                    {/* Two Column Layout: Left Form (1 col) | Right Sample Table (2 cols) */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                        {/* LEFT COLUMN: ALL FORM INPUTS */}
                        <div className="lg:col-span-1 space-y-3">
                            {/* SECTION 1: MATERIAL & SAMPLES */}
                            <section className="pb-3 border-b border-slate-200">
                                <h2 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1">
                                    <span className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">1</span>
                                    <span>Material & Samples</span>
                                </h2>
                                <div className="space-y-2">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Material Type</label>
                                        <select
                                            name="material_name"
                                            value={formData.material_name}
                                            onChange={(e) => setFormData(f => ({ ...f, material_name: e.target.value }))}
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition cursor-pointer text-xs"
                                        >
                                            <option value="">-- Select --</option>
                                            {materials.map(m => <option key={m} value={m}>{m}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">No. of Samples</label>
                                        <input
                                            type="number"
                                            name="no_of_samples"
                                            value={formData.no_of_samples}
                                            onChange={handleFormChange}
                                            placeholder="e.g., 5"
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition text-xs"
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* SECTION 2: REFERENCE INFORMATION */}
                            <section className="pb-3 border-b border-slate-200">
                                <h2 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1">
                                    <span className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">2</span>
                                    <span>Reference</span>
                                </h2>
                                <div className="space-y-2">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">TRF No.</label>
                                            <input
                                                type="text"
                                                name="trf_no"
                                                value={formData.trf_no}
                                                readOnly
                                                className="w-full px-2 py-1 border border-slate-300 rounded bg-slate-50 font-semibold text-slate-700 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Date</label>
                                            <input
                                                type="date"
                                                name="trf_date"
                                                value={formData.trf_date}
                                                onChange={handleFormChange}
                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Sample Particular</label>
                                        <input
                                            type="text"
                                            name="sample_particulars"
                                            value={formData.sample_particulars}
                                            onChange={handleFormChange}
                                            placeholder="Coal, Powder..."
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* SECTION 4: CUSTOMER INFORMATION */}
                            <section className="pb-3 border-b border-slate-200">
                                <h2 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1">
                                    <span className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">4</span>
                                    <span>Customer</span>
                                </h2>
                                <div className="space-y-2">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Organization / Name</label>
                                        <input
                                            type="text"
                                            name="customer_name"
                                            value={formData.customer_name}
                                            onChange={handleFormChange}
                                            placeholder="Name"
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Address</label>
                                        <textarea
                                            name="customer_address"
                                            value={formData.customer_address}
                                            onChange={handleFormChange}
                                            placeholder="Address"
                                            rows="1"
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition resize-none placeholder:text-slate-400 text-xs"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Landmark</label>
                                            <input
                                                type="text"
                                                name="customer_landmark"
                                                value={formData.customer_landmark}
                                                onChange={handleFormChange}
                                                placeholder="Landmark"
                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Area</label>
                                            <input
                                                type="text"
                                                name="customer_area"
                                                value={formData.customer_area}
                                                onChange={handleFormChange}
                                                placeholder="Area"
                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">City</label>
                                            <input
                                                type="text"
                                                name="customer_city"
                                                value={formData.customer_city}
                                                onChange={handleFormChange}
                                                placeholder="City"
                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">State</label>
                                            <input
                                                type="text"
                                                name="customer_state"
                                                value={formData.customer_state}
                                                onChange={handleFormChange}
                                                placeholder="State"
                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">PIN Code</label>
                                            <input
                                                type="text"
                                                name="customer_pin_code"
                                                value={formData.customer_pin_code}
                                                onChange={handleFormChange}
                                                placeholder="PIN"
                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Contact No.</label>
                                            <input
                                                type="tel"
                                                name="customer_contact_no"
                                                value={formData.customer_contact_no}
                                                onChange={handleFormChange}
                                                placeholder="Contact"
                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Alternate</label>
                                            <input
                                                type="tel"
                                                name="customer_additional_numbers"
                                                value={formData.customer_additional_numbers}
                                                onChange={handleFormChange}
                                                placeholder="Alt. No"
                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Email ID</label>
                                        <input
                                            type="email"
                                            name="customer_email"
                                            value={formData.customer_email}
                                            onChange={handleFormChange}
                                            placeholder="email@example.com"
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* SECTION 5: CONFORMITY & INTERPRETATION */}
                            <section className="pb-3 border-b border-slate-200">
                                <h2 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1">
                                    <span className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">5</span>
                                    <span>Test for Conformity & Interpretation</span>
                                </h2>
                                <div className="space-y-2">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Conformity</label>
                                        <div className="flex gap-3">
                                            {['YES', 'NO'].map(opt => (
                                                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="conformity"
                                                        value={opt}
                                                        checked={formData.conformity === opt}
                                                        onChange={handleFormChange}
                                                        className="w-2.5 h-2.5 accent-blue-600"
                                                    />
                                                    <span className="text-slate-700 text-xs">{opt}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Request for Opinion & Interpretation</label>
                                        <div className="flex gap-3">
                                            {['YES', 'NO'].map(opt => (
                                                <label key={opt} className="flex items-center gap-1 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="interpretation"
                                                        value={opt}
                                                        checked={formData.interpretation === opt}
                                                        onChange={handleFormChange}
                                                        className="w-2.5 h-2.5 accent-blue-600"
                                                    />
                                                    <span className="text-slate-700 text-xs">{opt}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* SECTION 4: ADDITIONAL INFO */}
                            <section className="pb-3 border-b border-slate-200">
                                <h2 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1">
                                    <span className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">4</span>
                                    <span>Additional</span>
                                </h2>
                                <div className="space-y-2">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Remark (If Any)</label>
                                        <textarea
                                            name="remarks"
                                            value={formData.remarks}
                                            onChange={handleFormChange}
                                            placeholder="Remarks..."
                                            rows="1"
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition resize-none placeholder:text-slate-400 text-xs"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Date of TRF</label>
                                            <input
                                                type="date"
                                                name="date_of_trf"
                                                value={formData.date_of_trf}
                                                onChange={handleFormChange}
                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Prob. Report Date</label>
                                            <input
                                                type="date"
                                                name="probable_reporting_date"
                                                value={formData.probable_reporting_date}
                                                onChange={handleFormChange}
                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Sample Code Numbers</label>
                                        <input
                                            type="text"
                                            name="sample_code_numbers"
                                            value={formData.sample_code_numbers}
                                            onChange={handleFormChange}
                                            placeholder="e.g., MPPL-75-26/Jan"
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Remarks if Any</label>
                                        <input
                                            type="text"
                                            name="final_remarks"
                                            value={formData.final_remarks}
                                            onChange={handleFormChange}
                                            placeholder="Additional remarks..."
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition placeholder:text-slate-400 text-xs"
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* SECTION 7: SAMPLE STATUS */}
                            <section className="pb-3 border-b border-slate-200">
                                <h2 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1">
                                    <span className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">7</span>
                                    <span>Sample Status</span>
                                </h2>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Accepted</label>
                                        <input
                                            type="number"
                                            name="sample_accepted"
                                            value={formData.sample_accepted}
                                            onChange={handleFormChange}
                                            placeholder="0"
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-0.5 uppercase">Rejected</label>
                                        <input
                                            type="number"
                                            name="sample_rejected"
                                            value={formData.sample_rejected}
                                            onChange={handleFormChange}
                                            placeholder="0"
                                            className="w-full px-2 py-1 border border-slate-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition text-xs"
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* Action Buttons */}
                            <div className="flex gap-2 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowPreview(true)}
                                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 border-2 border-slate-300 text-slate-700 font-bold rounded hover:bg-slate-50 transition text-xs"
                                >
                                    <Eye size={14} /> Preview
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded disabled:opacity-50 disabled:cursor-not-allowed transition text-xs"
                                >
                                    <Save size={16} /> {loading ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: SAMPLE MANAGEMENT FORM (2 columns wide) */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-3">
                                <div className="flex justify-between items-center mb-3">
                                    <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1">
                                        <span className="bg-green-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs">7</span>
                                        <span>Samples ({samples.length})</span>
                                    </h2>
                                    <button
                                        type="button"
                                        onClick={addSample}
                                        className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded font-medium transition text-xs"
                                    >
                                        <Plus size={16} /> Add Sample
                                    </button>
                                </div>

                                {/* Samples Form Cards */}
                                <div className="space-y-3 max-h-screen overflow-y-auto pr-2">
                                    {samples.length === 0 ? (
                                        <div className="px-4 py-8 text-center text-slate-500 font-medium border border-dashed border-slate-300 rounded-lg">
                                            No samples added. Click "Add Sample" to add.
                                        </div>
                                    ) : (
                                        samples.map((sample, index) => (
                                            <div key={sample.trf_sample_id} className="border border-slate-300 rounded-lg p-3 bg-slate-50">
                                                <div className="flex justify-between items-center mb-2">
                                                    <h3 className="text-xs font-bold text-slate-900">Sample {index + 1}</h3>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSample(index)}
                                                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1 rounded transition"
                                                        title="Remove sample"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Sample Details</label>
                                                        <input
                                                            type="text"
                                                            value={sample.sample_details}
                                                            onChange={(e) => handleSampleChange(index, 'sample_details', e.target.value)}
                                                            placeholder="e.g., WC/RR"
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Place of Inspection</label>
                                                        <input
                                                            type="text"
                                                            value={sample.inspection_place}
                                                            onChange={(e) => handleSampleChange(index, 'inspection_place', e.target.value)}
                                                            placeholder="Place"
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Date of Sampling</label>
                                                        <input
                                                            type="date"
                                                            value={sample.date_of_sampling}
                                                            onChange={(e) => handleSampleChange(index, 'date_of_sampling', e.target.value)}
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Quantity of Sample</label>
                                                        <div className="flex gap-1">
                                                            <input
                                                                type="number"
                                                                value={sample.quantity_of_sample}
                                                                onChange={(e) => handleSampleChange(index, 'quantity_of_sample', e.target.value)}
                                                                placeholder="Qty"
                                                                className="w-2/3 px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none"
                                                            />
                                                            <select
                                                                value={sample.quantity_unit}
                                                                onChange={(e) => handleSampleChange(index, 'quantity_unit', e.target.value)}
                                                                className="w-1/3 px-1 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none cursor-pointer"
                                                            >
                                                                <option>gm</option><option>kg</option><option>ml</option><option>L</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Particle Size</label>
                                                        <input
                                                            type="text"
                                                            value={sample.particle_size}
                                                            onChange={(e) => handleSampleChange(index, 'particle_size', e.target.value)}
                                                            placeholder="Size"
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Sample Condition</label>
                                                        <select
                                                            value={sample.sample_condition}
                                                            onChange={(e) => handleSampleChange(index, 'sample_condition', e.target.value)}
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none cursor-pointer"
                                                        >
                                                            <option>Satisfactory</option><option>Unsatisfactory</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Sample Identification</label>
                                                        <input
                                                            type="text"
                                                            value={sample.sample_identification}
                                                            onChange={(e) => handleSampleChange(index, 'sample_identification', e.target.value)}
                                                            placeholder="ID"
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Sample to be returned</label>
                                                        <select
                                                            value={sample.sample_to_be_returned}
                                                            onChange={(e) => handleSampleChange(index, 'sample_to_be_returned', e.target.value)}
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none cursor-pointer"
                                                        >
                                                            <option>Yes</option><option>No</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Testing Particulars</label>
                                                        <input
                                                            type="text"
                                                            value={sample.testing_particulars}
                                                            onChange={(e) => handleSampleChange(index, 'testing_particulars', e.target.value)}
                                                            placeholder="Testing"
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Test Method</label>
                                                        <input
                                                            type="text"
                                                            value={sample.test_method}
                                                            onChange={(e) => handleSampleChange(index, 'test_method', e.target.value)}
                                                            placeholder="IS:..."
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Test Parameter</label>
                                                        <input
                                                            type="text"
                                                            value={sample.test_parameter}
                                                            onChange={(e) => handleSampleChange(index, 'test_parameter', e.target.value)}
                                                            placeholder="Param"
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-slate-700 mb-0.5">Sample Code No.</label>
                                                        <input
                                                            type="text"
                                                            value={sample.sample_code_no}
                                                            onChange={(e) => handleSampleChange(index, 'sample_code_no', e.target.value)}
                                                            placeholder="Code"
                                                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none bg-slate-100"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
            {showPreview && (
                <TRFFormPreview
                    formData={formData}
                    samples={samples}
                    onClose={() => setShowPreview(false)}
                />
            )}
        </div >
    );
};

export default FillTRFForm;
