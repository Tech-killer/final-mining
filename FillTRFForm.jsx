import React, { useState, useEffect, useCallback } from 'react';
import { ChevronDown, Plus, Trash2, Save, AlertCircle, Eye } from 'lucide-react';
import TRFFormPreview from '../../component/TRFFormPreview';

// ========== SEPARATE COMPONENT - FormField ==========
const FormField = ({ label, name, type = 'text', value, onChange, required, placeholder, options }) => (
    <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {type === 'select' ? (
            <select
                name={name}
                value={value ?? ''}
                onChange={onChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
                <option value="">Select {label}</option>
                {options?.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                ))}
            </select>
        ) : type === 'textarea' ? (
            <textarea
                name={name}
                value={value ?? ''}
                onChange={onChange}
                placeholder={placeholder}
                maxLength={500}
                rows="3"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
        ) : type === 'email' ? (
            <input
                type="email"
                name={name}
                value={value ?? ''}
                onChange={onChange}
                placeholder={placeholder}
                maxLength={100}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
        ) : type === 'tel' ? (
            <input
                type="tel"
                name={name}
                value={value ?? ''}
                onChange={onChange}
                placeholder={placeholder}
                maxLength={15}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
        ) : type === 'number' ? (
            <input
                type="number"
                name={name}
                value={value ?? ''}
                onChange={onChange}
                placeholder={placeholder}
                min={name === 'pincode' || name === 'no_of_samples' ? '0' : undefined}
                max={name === 'pincode' ? '999999' : undefined}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
        ) : type === 'date' ? (
            <input
                type="date"
                name={name}
                value={value ?? ''}
                onChange={onChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
        ) : (
            <input
                type="text"
                name={name}
                value={value ?? ''}
                onChange={onChange}
                placeholder={placeholder}
                maxLength={100}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
        )}
    </div>
);

// ========== SEPARATE COMPONENT - SectionHeader ==========
const SectionHeader = ({ title, isActive, onClick }) => (
    <button
        onClick={onClick}
        type="button"
        className="w-full bg-gradient-to-r from-slate-50 to-slate-100 border-l-4 border-blue-500 p-4 rounded-lg flex items-center justify-between hover:bg-slate-100 transition-colors"
    >
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
        <ChevronDown
            size={20}
            className={`text-slate-600 transition-transform ${isActive ? 'rotate-180' : ''}`}
        />
    </button>
);

// ========== SEPARATE COMPONENT - SampleRow ==========
const SampleRow = ({ sample, index, onSampleChange, onRemove, canRemove, scopeData = [] }) => {
    // Derive unique materials
    const materials = React.useMemo(() =>
        [...new Set(scopeData.map(item => item.material_name))],
        [scopeData]
    );

    // Derive parameters based on selected material
    const parameters = React.useMemo(() => {
        if (!sample.material_name) return [];
        return [...new Set(
            scopeData
                .filter(item => item.material_name === sample.material_name)
                .map(item => item.test_parameters)
        )];
    }, [scopeData, sample.material_name]);

    // Derive methods based on selected material and parameter
    const methods = React.useMemo(() => {
        if (!sample.material_name || !sample.test_parameter) return [];
        return [...new Set(
            scopeData
                .filter(item =>
                    item.material_name === sample.material_name &&
                    item.test_parameters === sample.test_parameter
                )
                .map(item => item.test_method)
        )];
    }, [scopeData, sample.material_name, sample.test_parameter]);

    return (
        <tr className="border-t border-slate-200 hover:bg-slate-50 transition-colors">
            <td className="p-2 font-medium text-slate-900">{index + 1}</td>
            <td className="p-2">
                <input
                    type="text"
                    value={sample.sample_details}
                    onChange={(e) => onSampleChange(index, 'sample_details', e.target.value)}
                    maxLength={100}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Powder/Liquid"
                />
            </td>
            <td className="p-2">
                <input
                    type="text"
                    value={sample.inspection_place}
                    onChange={(e) => onSampleChange(index, 'inspection_place', e.target.value)}
                    maxLength={100}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Place"
                />
            </td>
            <td className="p-2">
                <input
                    type="date"
                    value={sample.date_of_sampling}
                    onChange={(e) => onSampleChange(index, 'date_of_sampling', e.target.value)}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
            </td>
            <td className="p-2">
                <select
                    value={sample.material_name}
                    onChange={(e) => {
                        onSampleChange(index, 'material_name', e.target.value);
                        // Reset dependent fields
                        onSampleChange(index, 'test_parameter', '');
                        onSampleChange(index, 'test_method', '');
                    }}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                    <option value="">Select Material</option>
                    {materials.map(mat => (
                        <option key={mat} value={mat}>{mat}</option>
                    ))}
                </select>
            </td>
            <td className="p-2">
                <input
                    type="number"
                    value={sample.quantity_of_sample}
                    onChange={(e) => onSampleChange(index, 'quantity_of_sample', e.target.value)}
                    min={0}
                    step={0.01}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="100"
                />
            </td>
            <td className="p-2">
                <select
                    value={sample.quantity_unit}
                    onChange={(e) => onSampleChange(index, 'quantity_unit', e.target.value)}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                    <option value="">Select</option>
                    <option value="gm">gm</option>
                    <option value="kg">kg</option>
                    <option value="ml">ml</option>
                    <option value="l">l</option>
                    <option value="pcs">pcs</option>
                    <option value="bags">bags</option>
                </select>
            </td>
            <td className="p-2">
                <input
                    type="text"
                    value={sample.particle_size}
                    onChange={(e) => onSampleChange(index, 'particle_size', e.target.value)}
                    maxLength={50}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="100 micron"
                />
            </td>
            <td className="p-2">
                <select
                    value={sample.sample_condition}
                    onChange={(e) => onSampleChange(index, 'sample_condition', e.target.value)}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                    <option value="">Select</option>
                    <option value="Satisfactory">Satisfactory</option>
                    <option value="Unsatisfactory">Unsatisfactory</option>
                </select>
            </td>
            <td className="p-2">
                <input
                    type="text"
                    value={sample.sample_identification}
                    onChange={(e) => onSampleChange(index, 'sample_identification', e.target.value)}
                    maxLength={50}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="ID"
                />
            </td>
            <td className="p-2">
                <select
                    value={sample.sample_to_be_returned}
                    onChange={(e) => onSampleChange(index, 'sample_to_be_returned', e.target.value)}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                </select>
            </td>
            <td className="p-2">
                <input
                    type="text"
                    value={sample.testing_particulars}
                    onChange={(e) => onSampleChange(index, 'testing_particulars', e.target.value)}
                    maxLength={200}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Particulars"
                />
            </td>
            <td className="p-2">
                <select
                    value={sample.test_parameter}
                    onChange={(e) => {
                        onSampleChange(index, 'test_parameter', e.target.value);
                        onSampleChange(index, 'test_method', '');
                    }}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    disabled={!sample.material_name}
                >
                    <option value="">Select Parameter</option>
                    {parameters.map(param => (
                        <option key={param} value={param}>{param}</option>
                    ))}
                </select>
            </td>
            <td className="p-2">
                <select
                    value={sample.test_method}
                    onChange={(e) => onSampleChange(index, 'test_method', e.target.value)}
                    className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                    disabled={!sample.test_parameter}
                >
                    <option value="">Select Method</option>
                    {methods.map(method => (
                        <option key={method} value={method}>{method}</option>
                    ))}
                </select>
            </td>
            <td className="p-2 text-center">
                {canRemove && (
                    <button
                        type="button"
                        onClick={() => onRemove(index)}
                        className="text-red-600 hover:bg-red-50 p-1 rounded transition-colors inline-flex items-center justify-center"
                    >
                        <Trash2 size={16} />
                    </button>
                )}
            </td>
        </tr>
    );
};

// ========== MAIN COMPONENT ==========
const FillTRFForm = () => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://difi-lims.com/Harsh/backend';

    const createEmptySample = useCallback((id = null) => ({
        trf_sample_id: id || Date.now() + Math.random(),
        sample_details: '',
        inspection_place: '',
        date_of_sampling: '',
        material_name: '',
        quantity_of_sample: '',
        quantity_unit: '',
        particle_size: '',
        sample_condition: '',
        sample_identification: '',
        sample_to_be_returned: 'Yes',
        testing_particulars: '',
        test_method: '',
        test_parameter: ''
    }), []);

    const [activeSection, setActiveSection] = useState('general');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPreview, setShowPreview] = useState(false);
    const [trfList, setTrfList] = useState([]);
    const [selectedTrfId, setSelectedTrfId] = useState(null);
    const [isLoadingTrf, setIsLoadingTrf] = useState(false);

    const [formData, setFormData] = useState({
        trf_no: '',
        trf_date: new Date().toISOString().split('T')[0],
        sample_particulars: '',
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
        no_of_samples: 0,
        conformity: '',
        interpretation: '',
        sample_accepted_by: '',
        sample_receiving_date: '',
        probable_reporting_date: '',
        remarks: '',
        trf_current_date: new Date().toISOString().split('T')[0],
        trf_current_time: new Date().toTimeString().split(' ')[0]
    });

    const [samples, setSamples] = useState([]);
    const [scopeData, setScopeData] = useState([]);

    useEffect(() => {
        const fetchScopeData = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/scope_of_material.php?action=get_all`);
                const data = await response.json();
                if (data.status === 'success') {
                    setScopeData(data.data);
                }
            } catch (err) {
                console.error('Error loading scope data:', err);
            }
        };
        fetchScopeData();
    }, [API_BASE_URL]);

    useEffect(() => {
        setSamples([createEmptySample()]);
    }, [createEmptySample]);

    const toggleSection = useCallback((sectionId) => {
        setActiveSection(prev => prev === sectionId ? null : sectionId);
    }, []);

    const handleFormChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (name === 'no_of_samples') {
            const numSamples = parseInt(value) || 0;
            setSamples(prev => {
                if (numSamples > prev.length) {
                    const newSamples = [];
                    for (let i = prev.length; i < numSamples; i++) {
                        newSamples.push(createEmptySample());
                    }
                    return [...prev, ...newSamples];
                } else if (numSamples < prev.length) {
                    return prev.slice(0, numSamples);
                }
                return prev;
            });
        }
    }, [createEmptySample]);

    const handleSampleChange = useCallback((index, field, value) => {
        setSamples(prev => {
            const newSamples = [...prev];
            newSamples[index] = {
                ...newSamples[index],
                [field]: value
            };
            return newSamples;
        });
    }, []);

    const addSample = useCallback(() => {
        setSamples(prev => {
            const newLength = prev.length + 1;
            setFormData(f => ({ ...f, no_of_samples: newLength }));
            return [...prev, createEmptySample()];
        });
    }, [createEmptySample]);

    const removeSample = useCallback((index) => {
        setSamples(prev => {
            const newLength = Math.max(0, prev.length - 1);
            setFormData(f => ({ ...f, no_of_samples: newLength }));
            return prev.filter((_, i) => i !== index);
        });
    }, []);

    useEffect(() => {
        loadTRFList();
    }, []);

    const loadTRFList = async () => {
        try {
            setIsLoadingTrf(true);
            const response = await fetch(`${API_BASE_URL}/fetch_trf.php?action=get_all`);
            const data = await response.json();
            if (data.status === 'success' && data.data) {
                setTrfList(data.data);
            }
        } catch (err) {
            console.error('Error loading TRF list:', err);
        } finally {
            setIsLoadingTrf(false);
        }
    };

    const loadTRF = async (trfId) => {
        try {
            setIsLoadingTrf(true);
            const response = await fetch(`${API_BASE_URL}/fetch_trf.php?action=get&id=${trfId}`);
            const data = await response.json();

            if (data.status === 'success') {
                const trf = data.trf_data;
                setFormData({
                    trf_no: trf.trf_no,
                    trf_date: trf.trf_date,
                    sample_particulars: trf.sample_particulars || '',
                    customer_name: trf.customer_name,
                    customer_address: trf.customer_address || '',
                    landmark: trf.landmark || '',
                    area: trf.area || '',
                    city: trf.city || '',
                    state: trf.state || '',
                    pincode: trf.pincode || '',
                    customer_contact_no: trf.customer_contact_no || '',
                    customer_alternate_no: trf.customer_alternate_no || '',
                    customer_email_id: trf.customer_email_id || '',
                    no_of_samples: trf.no_of_samples || 0,
                    conformity: trf.conformity || '',
                    interpretation: trf.interpretation || '',
                    sample_accepted_by: trf.sample_accepted_by || '',
                    sample_receiving_date: trf.sample_receiving_date || '',
                    probable_reporting_date: trf.probable_reporting_date || '',
                    remarks: trf.remarks || '',
                    trf_current_date: trf.trf_current_date || new Date().toISOString().split('T')[0],
                    trf_current_time: trf.trf_current_time || new Date().toTimeString().split(' ')[0],
                    trf_id: trfId
                });

                if (data.samples && data.samples.length > 0) {
                    setSamples(data.samples.map((s, idx) => ({
                        trf_sample_id: s.trf_sample_id || Date.now() + idx,
                        sample_details: s.sample_details || '',
                        inspection_place: s.inspection_place || '',
                        date_of_sampling: s.date_of_sampling || '',
                        material_name: s.material_name || '',
                        quantity_of_sample: s.quantity_of_sample || '',
                        quantity_unit: s.quantity_unit || '',
                        particle_size: s.particle_size || '',
                        sample_condition: s.sample_condition || '',
                        sample_identification: s.sample_identification || '',
                        sample_to_be_returned: s.sample_to_be_returned || 'Yes',
                        testing_particulars: s.testing_particulars || '',
                        test_method: s.test_method || '',
                        test_parameter: s.test_parameter || ''
                    })));
                }

                setSuccess('TRF data loaded successfully');
                setTimeout(() => setSuccess(''), 3000);
            } else {
                setError(data.message || 'Failed to load TRF');
            }
        } catch (err) {
            setError('Error loading TRF: ' + err.message);
        } finally {
            setIsLoadingTrf(false);
        }
    };

    const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const isValidPhone = (phone) => phone ? /^[\d\s\-\+\(\)]{10,}$/.test(phone) : true;
    const isValidPincode = (pincode) => pincode ? /^\d{6}$/.test(pincode) : true;

    const sanitizeData = (data) => {
        const sanitized = { ...data };
        Object.keys(sanitized).forEach(key => {
            if (typeof sanitized[key] === 'string') {
                sanitized[key] = sanitized[key].trim();
            }
        });
        return sanitized;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.trf_no.trim()) {
            setError('TRF Number is required');
            return;
        }
        if (!formData.customer_name.trim()) {
            setError('Customer Name is required');
            return;
        }
        if (formData.pincode && !isValidPincode(formData.pincode)) {
            setError('Pin code must be exactly 6 digits');
            return;
        }
        if (formData.customer_contact_no && !isValidPhone(formData.customer_contact_no)) {
            setError('Contact number must be at least 10 digits with valid format');
            return;
        }
        if (formData.customer_alternate_no && !isValidPhone(formData.customer_alternate_no)) {
            setError('Alternate contact number must be at least 10 digits with valid format');
            return;
        }
        if (formData.customer_email_id && !isValidEmail(formData.customer_email_id)) {
            setError('Please enter a valid email address');
            return;
        }
        if (samples.length === 0) {
            setError('At least one sample is required');
            return;
        }

        const invalidSample = samples.find(s => {
            if (s.material_name.trim() && !s.quantity_of_sample) return true;
            if (s.quantity_of_sample && parseFloat(s.quantity_of_sample) <= 0) return true;
            return false;
        });

        if (invalidSample) {
            setError('All samples with material names must have a positive quantity');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const submitData = {
                ...sanitizeData(formData),
                samples: samples.map(s => sanitizeData(s))
            };

            const response = await fetch(`${API_BASE_URL}/fetch_trf.php?action=save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(submitData)
            });

            const data = await response.json();

            if (data.status === 'success') {
                setSuccess('TRF saved successfully! TRF ID: ' + data.trf_id);
                setFormData(prev => ({
                    ...prev,
                    trf_no: '',
                    sample_particulars: '',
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
                    no_of_samples: 0,
                    conformity: '',
                    interpretation: '',
                    sample_accepted_by: '',
                    sample_receiving_date: '',
                    probable_reporting_date: '',
                    remarks: '',
                    trf_id: null
                }));
                setSamples([createEmptySample()]);
                loadTRFList();
            } else {
                setError(data.message || 'Failed to save TRF');
            }
        } catch (err) {
            setError('Error saving TRF: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Fill Test Request Form (TRF)</h1>
                    <p className="text-slate-600">Submit your test requisition with sample details</p>
                </div>

                {error && (
                    <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start gap-3">
                        <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <h3 className="font-semibold text-red-800">Error</h3>
                            <p className="text-red-700 text-sm">{error}</p>
                        </div>
                    </div>
                )}

                {success && (
                    <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                        <p className="text-green-800 font-semibold">{success}</p>
                    </div>
                )}

                <div className="mb-8 bg-white rounded-xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4">Load Existing TRF</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <select
                            value={selectedTrfId || ''}
                            onChange={(e) => {
                                const id = e.target.value;
                                setSelectedTrfId(id ? parseInt(id) : null);
                                if (id) loadTRF(parseInt(id));
                            }}
                            disabled={isLoadingTrf}
                            className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">-- Select a TRF to load --</option>
                            {trfList.map(trf => (
                                <option key={trf.trf_id} value={trf.trf_id}>
                                    {trf.trf_no} - {trf.customer_name} ({trf.trf_date})
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={loadTRFList}
                            disabled={isLoadingTrf}
                            className="px-4 py-2 border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-50"
                        >
                            {isLoadingTrf ? 'Loading...' : 'Refresh List'}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedTrfId(null);
                                setFormData(prev => ({
                                    ...prev,
                                    trf_no: '',
                                    trf_date: new Date().toISOString().split('T')[0],
                                    trf_id: null
                                }));
                            }}
                            className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                            New Form
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* General Information */}
                    <div className="bg-white rounded-xl shadow-sm">
                        <SectionHeader
                            title="General Information"
                            isActive={activeSection === 'general'}
                            onClick={() => toggleSection('general')}
                        />
                        {activeSection === 'general' && (
                            <div className="p-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField label="TRF Number" name="trf_no" value={formData.trf_no} onChange={handleFormChange} required placeholder="e.g., TRF-2025-001" />
                                <FormField label="TRF Date" name="trf_date" type="date" value={formData.trf_date} onChange={handleFormChange} required />
                                <div className="md:col-span-2">
                                    <FormField label="Sample Particulars" name="sample_particulars" type="textarea" value={formData.sample_particulars} onChange={handleFormChange} placeholder="Describe the sample particulars..." />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Customer Information */}
                    <div className="bg-white rounded-xl shadow-sm">
                        <SectionHeader
                            title="Customer Information"
                            isActive={activeSection === 'customer'}
                            onClick={() => toggleSection('customer')}
                        />
                        {activeSection === 'customer' && (
                            <div className="p-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField label="Customer Name" name="customer_name" value={formData.customer_name} onChange={handleFormChange} required />
                                <FormField label="Contact Number" name="customer_contact_no" type="tel" value={formData.customer_contact_no} onChange={handleFormChange} />
                                <div className="md:col-span-2">
                                    <FormField label="Customer Address" name="customer_address" type="textarea" value={formData.customer_address} onChange={handleFormChange} />
                                </div>
                                <FormField label="Landmark" name="landmark" value={formData.landmark} onChange={handleFormChange} />
                                <FormField label="Area" name="area" value={formData.area} onChange={handleFormChange} />
                                <FormField label="City" name="city" value={formData.city} onChange={handleFormChange} />
                                <FormField label="State" name="state" value={formData.state} onChange={handleFormChange} />
                                <FormField label="Pin Code" name="pincode" type="number" value={formData.pincode} onChange={handleFormChange} />
                                <FormField label="Alternate Contact Number" name="customer_alternate_no" type="tel" value={formData.customer_alternate_no} onChange={handleFormChange} />
                                <FormField label="Email ID" name="customer_email_id" type="email" value={formData.customer_email_id} onChange={handleFormChange} />
                            </div>
                        )}
                    </div>

                    {/* Sample Details */}
                    <div className="bg-white rounded-xl shadow-sm">
                        <div className="p-6 border-b border-slate-200">
                            <div className="flex items-center justify-between">
                                <SectionHeader
                                    title={`Sample Details (${samples.length})`}
                                    isActive={activeSection === 'samples'}
                                    onClick={() => toggleSection('samples')}
                                />
                                <button
                                    type="button"
                                    onClick={addSample}
                                    className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                                >
                                    <Plus size={18} /> Add Sample
                                </button>
                            </div>
                        </div>

                        {activeSection === 'samples' && (
                            <div className="p-6 border-t border-slate-200 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField label="Number of Samples" name="no_of_samples" type="number" value={formData.no_of_samples} onChange={handleFormChange} />
                                </div>

                                <div className="mt-8">
                                    <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                                        <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
                                        Sample Information Table
                                    </h3>
                                    <div className="overflow-x-auto border border-slate-300 rounded-lg">
                                        <table className="w-full text-xs md:text-sm">
                                            <thead className="bg-slate-700 text-white sticky top-0">
                                                <tr>
                                                    <th className="p-2 text-left whitespace-nowrap">Srn</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Sample Details</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Place of Inspection</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Date of Sampling</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Material Name</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Qty</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Unit</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Particle Size</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Sample Condition</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Sample ID</th>
                                                    <th className="p-2 text-left whitespace-nowrap">To be Returned</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Testing Particulars</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Test Method</th>
                                                    <th className="p-2 text-left whitespace-nowrap">Test Parameter</th>
                                                    <th className="p-2 text-center whitespace-nowrap">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {samples.map((sample, index) => (
                                                    <SampleRow
                                                        key={sample.trf_sample_id}
                                                        sample={sample}
                                                        index={index}
                                                        onSampleChange={handleSampleChange}
                                                        onRemove={removeSample}
                                                        canRemove={samples.length > 1}
                                                        scopeData={scopeData}
                                                    />
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Testing & Remarks */}
                    <div className="bg-white rounded-xl shadow-sm">
                        <SectionHeader
                            title="Testing & Remarks"
                            isActive={activeSection === 'testing'}
                            onClick={() => toggleSection('testing')}
                        />
                        {activeSection === 'testing' && (
                            <div className="p-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField label="Sample Accepted By" name="sample_accepted_by" value={formData.sample_accepted_by} onChange={handleFormChange} />
                                <FormField label="Sample Receiving Date" name="sample_receiving_date" type="date" value={formData.sample_receiving_date} onChange={handleFormChange} />
                                <FormField label="Probable Reporting Date" name="probable_reporting_date" type="date" value={formData.probable_reporting_date} onChange={handleFormChange} />
                                <FormField label="Conformity" name="conformity" type="select" value={formData.conformity} onChange={handleFormChange} options={['Satisfactory', 'Unsatisfactory', 'Conditional']} />
                                <FormField label="Interpretation" name="interpretation" type="select" value={formData.interpretation} onChange={handleFormChange} options={['Accept', 'Reject', 'Review']} />
                                <div className="md:col-span-2">
                                    <FormField label="Remarks" name="remarks" type="textarea" value={formData.remarks} onChange={handleFormChange} placeholder="Any additional remarks..." />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex justify-end gap-4">
                        <button type="reset" className="px-6 py-2.5 border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                            Reset
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowPreview(true)}
                            className="flex items-center gap-2 px-6 py-2.5 border border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                        >
                            <Eye size={18} /> Preview Form
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <><div className="animate-spin">⏳</div> Submitting...</>
                            ) : (
                                <><Save size={18} /> Submit TRF</>
                            )}
                        </button>
                    </div>

                    {showPreview && (
                        <TRFFormPreview
                            formData={formData}
                            samples={samples}
                            onClose={() => setShowPreview(false)}
                        />
                    )}
                </form>
            </div>
        </div>
    );
};

export default FillTRFForm;
