import React, { useState, useEffect } from 'react';
import { Send, Loader, X } from 'lucide-react';
import TRFPreview from '../../component/TRFPreview';

const FillTRFForm = () => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://difi-lims.com/Harsh/backend';
    
    const [templates, setTemplates] = useState([]);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [formData, setFormData] = useState({});
    const [samples, setSamples] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPreview, setShowPreview] = useState(false);

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    // Fetch available templates on mount
    useEffect(() => {
        fetchTemplates();
    }, []);

    // Initialize form data when template is selected
    useEffect(() => {
        if (selectedTemplate) {
            const initialData = {};
            selectedTemplate.format_sections.forEach(section => {
                section.fields.forEach(field => {
                    initialData[field.name] = '';
                });
            });
            setFormData(initialData);
            setSamples([]);
        }
    }, [selectedTemplate]);

    const fetchTemplates = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/trf.php?action=get_templates`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (data.status === 'success') {
                setTemplates(data.templates || []);
            } else {
                setError(data.message || 'Failed to fetch templates');
            }
        } catch (err) {
            setError('Error fetching templates: ' + err.message);
        }
    };

    const handleFieldChange = (fieldName, value) => {
        // Sanitize string values
        const sanitizedValue = typeof value === 'string' ? value.trim() : value;
        setFormData(prev => ({
            ...prev,
            [fieldName]: sanitizedValue
        }));
    };

    // Validation utilities
    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const isValidPhone = (phone) => {
        const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
        return phone ? phoneRegex.test(phone) : true;
    };

    const handleAddSample = () => {
        setSamples([...samples, {
            id: Date.now(),
            sample_id: '',
            description: '',
            quantity: '',
            unit: '',
            condition: ''
        }]);
    };

    const handleDeleteSample = (id) => {
        setSamples(samples.filter(s => s.id !== id));
    };

    const handleSampleChange = (id, field, value) => {
        setSamples(samples.map(sample => 
            sample.id === id ? { ...sample, [field]: value } : sample
        ));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedTemplate) {
            setError('Please select a template');
            return;
        }

        // Validate required fields
        let missingFields = [];
        let invalidFields = [];
        
        selectedTemplate.format_sections.forEach(section => {
            section.fields.forEach(field => {
                const value = formData[field.name];
                
                if (field.required && !value) {
                    missingFields.push(field.label);
                }
                
                // Validate email fields
                if (value && field.type === 'email' && !isValidEmail(value)) {
                    invalidFields.push(`${field.label} must be a valid email`);
                }
                
                // Validate phone fields
                if (value && (field.name.includes('phone') || field.name.includes('contact')) && !isValidPhone(value)) {
                    invalidFields.push(`${field.label} must be a valid phone number`);
                }
            });
        });

        if (missingFields.length > 0) {
            setError(`Please fill required fields: ${missingFields.join(', ')}`);
            return;
        }

        if (invalidFields.length > 0) {
            setError(invalidFields.join('; '));
            return;
        }

        setLoading(true);
        try {
            const payload = {
                action: 'submit_trf',
                template_id: selectedTemplate.id,
                user_id: user.id,
                form_data: Object.entries(formData).reduce((acc, [key, val]) => {
                    acc[key] = typeof val === 'string' ? val.trim() : val;
                    return acc;
                }, {}),
                samples_data: samples
            };

            const response = await fetch(`${API_BASE_URL}/trf.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (data.status === 'success') {
                setSuccess(`TRF submitted successfully! TRF No: ${data.trf_no}`);
                setTimeout(() => window.history.back(), 2000);
            } else {
                setError(data.message || 'Failed to submit TRF');
            }
        } catch (err) {
            setError('Error submitting TRF: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!selectedTemplate) {
        return (
            <div className="min-h-screen bg-slate-50 p-6">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl font-bold text-slate-900 mb-2">Fill Test Request Form</h1>
                    <p className="text-slate-600 mb-8">Select a template to start filling the form</p>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {templates.length === 0 ? (
                            <div className="col-span-2 text-center p-12 bg-white rounded-lg">
                                <p className="text-slate-500">No templates available yet. Admin needs to create templates first.</p>
                            </div>
                        ) : (
                            templates.map(template => (
                                <div
                                    key={template.id}
                                    onClick={() => setSelectedTemplate(template)}
                                    className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer p-6 border-2 border-transparent hover:border-blue-500"
                                >
                                    <h3 className="text-lg font-bold text-slate-900">{template.template_name}</h3>
                                    <p className="text-slate-600 text-sm mt-2">{template.description}</p>
                                    <div className="mt-4 flex justify-between items-center">
                                        <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                                            {template.format_sections?.length || 0} sections
                                        </span>
                                        <span className={`text-xs px-3 py-1 rounded-full ${
                                            template.is_active 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {template.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex justify-between items-start">
                    <div>
                        <h1 className="text-4xl font-bold text-slate-900">{selectedTemplate.template_name}</h1>
                        <p className="text-slate-600 mt-2">{selectedTemplate.description}</p>
                    </div>
                    <button
                        onClick={() => setSelectedTemplate(null)}
                        className="p-2 text-slate-500 hover:bg-slate-200 rounded-lg"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Error & Success Messages */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
                        {success}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-8">
                    {selectedTemplate.format_sections.map((section, sectionIdx) => (
                        <div key={sectionIdx} className="bg-white rounded-lg shadow p-6">
                            {/* Section Header */}
                            <h2 className="text-xl font-bold text-slate-900 pb-4 border-b-2 border-blue-600 mb-6">
                                {section.name}
                            </h2>

                            {/* Section Fields */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {section.fields.map((field) => (
                                    <div key={field.id} className={['textarea', 'table'].includes(field.type) ? 'col-span-2' : ''}>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            {field.label}
                                            {field.required && <span className="text-red-500 ml-1">*</span>}
                                        </label>

                                        {field.type === 'textarea' ? (
                                            <textarea
                                                name={field.name}
                                                value={formData[field.name] || ''}
                                                onChange={(e) => handleFieldChange(field.name, e.target.value)}
                                                disabled={field.readonly}
                                                placeholder={field.label}
                                                maxLength={500}
                                                rows="4"
                                                className="block w-full rounded-md border border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 disabled:opacity-50 disabled:cursor-not-allowed"
                                            />
                                        ) : field.type === 'table' ? (
                                            <div className="border border-slate-300 rounded-md overflow-hidden">
                                                <table className="w-full text-sm">
                                                    <thead className="bg-slate-100 border-b">
                                                        <tr>
                                                            <th className="px-3 py-2 text-left font-semibold text-slate-700">Column 1</th>
                                                            <th className="px-3 py-2 text-left font-semibold text-slate-700">Column 2</th>
                                                            <th className="px-3 py-2 text-left font-semibold text-slate-700">Column 3</th>
                                                            <th className="px-3 py-2 text-center font-semibold text-slate-700 w-12">
                                                                <span title="Add Row">+</span>
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {(formData[field.name] || []).map((row, rowIdx) => (
                                                            <tr key={rowIdx} className="border-b hover:bg-slate-50">
                                                                {[0, 1, 2].map((colIdx) => (
                                                                    <td key={colIdx} className="p-2">
                                                                        <input
                                                                            type="text"
                                                                            value={row[colIdx] || ''}
                                                                            onChange={(e) => {
                                                                                const tableData = formData[field.name] || [];
                                                                                tableData[rowIdx] = tableData[rowIdx] || [];
                                                                                tableData[rowIdx][colIdx] = e.target.value;
                                                                                handleFieldChange(field.name, tableData);
                                                                            }}
                                                                            disabled={field.readonly}
                                                                            className="w-full p-2 border border-slate-200 rounded text-xs disabled:opacity-50"
                                                                            placeholder={`Cell ${colIdx + 1}`}
                                                                        />
                                                                    </td>
                                                                ))}
                                                                <td className="p-2 text-center">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const tableData = formData[field.name] || [];
                                                                            tableData.splice(rowIdx, 1);
                                                                            handleFieldChange(field.name, tableData);
                                                                        }}
                                                                        className="text-red-600 hover:text-red-800 text-sm font-bold"
                                                                    >
                                                                        −
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                        <tr className="bg-slate-50 border-t-2">
                                                            <td colSpan="4" className="p-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const tableData = formData[field.name] || [];
                                                                        tableData.push(['', '', '']);
                                                                        handleFieldChange(field.name, tableData);
                                                                    }}
                                                                    className="w-full py-1 text-blue-600 hover:bg-blue-50 rounded text-sm font-medium transition"
                                                                    disabled={field.readonly}
                                                                >
                                                                    + Add Row
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : field.type === 'checkbox' ? (
                                            <input
                                                type="checkbox"
                                                name={field.name}
                                                checked={formData[field.name] === true}
                                                onChange={(e) => handleFieldChange(field.name, e.target.checked)}
                                                disabled={field.readonly}
                                                className="rounded border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                            />
                                        ) : (
                                            <input
                                                type={field.type}
                                                name={field.name}
                                                value={formData[field.name] || ''}
                                                onChange={(e) => handleFieldChange(field.name, e.target.value)}
                                                disabled={field.readonly}
                                                placeholder={field.label}
                                                maxLength={field.type === 'email' ? 100 : field.type === 'tel' ? 15 : 200}
                                                min={field.type === 'number' ? 0 : undefined}
                                                className="block w-full rounded-md border border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3 disabled:opacity-50 disabled:cursor-not-allowed"
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}

                    {/* Samples Section */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-xl font-bold text-slate-900 pb-4 border-b-2 border-blue-600 mb-6">
                            Sample Details
                        </h2>

                        {samples.length > 0 && (
                            <div className="overflow-x-auto mb-6">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-blue-600 text-white">
                                            <th className="p-3 text-left">#</th>
                                            <th className="p-3 text-left">Sample ID</th>
                                            <th className="p-3 text-left">Description</th>
                                            <th className="p-3 text-center">Quantity</th>
                                            <th className="p-3 text-center">Unit</th>
                                            <th className="p-3 text-left">Condition</th>
                                            <th className="p-3 text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {samples.map((sample, idx) => (
                                            <tr key={sample.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                                                <td className="p-3 text-center">{idx + 1}</td>
                                                <td className="p-3">
                                                    <input
                                                        type="text"
                                                        value={sample.sample_id}
                                                        onChange={(e) => handleSampleChange(sample.id, 'sample_id', e.target.value)}
                                                        maxLength={50}
                                                        className="w-full rounded border border-slate-300 p-2 text-sm"
                                                        placeholder="S-001"
                                                    />
                                                </td>
                                                <td className="p-3">
                                                    <input
                                                        type="text"
                                                        value={sample.description}
                                                        onChange={(e) => handleSampleChange(sample.id, 'description', e.target.value)}
                                                        maxLength={200}
                                                        className="w-full rounded border border-slate-300 p-2 text-sm"
                                                        placeholder="Description"
                                                    />
                                                </td>
                                                <td className="p-3">
                                                    <input
                                                        type="number"
                                                        value={sample.quantity}
                                                        onChange={(e) => handleSampleChange(sample.id, 'quantity', e.target.value)}
                                                        min={0}
                                                        step={0.01}
                                                        className="w-full rounded border border-slate-300 p-2 text-sm text-center"
                                                        placeholder="100"
                                                    />
                                                </td>
                                                <td className="p-3">
                                                    <input
                                                        type="text"
                                                        value={sample.unit}
                                                        onChange={(e) => handleSampleChange(sample.id, 'unit', e.target.value)}
                                                        maxLength={20}
                                                        className="w-full rounded border border-slate-300 p-2 text-sm text-center"
                                                        placeholder="kg"
                                                    />
                                                </td>
                                                <td className="p-3">
                                                    <input
                                                        type="text"
                                                        value={sample.condition}
                                                        onChange={(e) => handleSampleChange(sample.id, 'condition', e.target.value)}
                                                        maxLength={100}
                                                        className="w-full rounded border border-slate-300 p-2 text-sm"
                                                        placeholder="Good"
                                                    />
                                                </td>
                                                <td className="p-3 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteSample(sample.id)}
                                                        className="text-red-600 hover:bg-red-50 p-2 rounded"
                                                    >
                                                        Remove
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={handleAddSample}
                            className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition font-medium"
                        >
                            + Add Sample
                        </button>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 sticky bottom-6">
                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="px-6 py-3 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowPreview(true)}
                            className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition"
                        >
                            Preview
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            <Send size={20} />
                            {loading ? 'Submitting...' : 'Submit TRF'}
                        </button>
                    </div>
                </form>

                {/* Preview Modal */}
                {showPreview && (
                    <TRFPreview
                        formData={formData}
                        samples={samples}
                        logoPreview={selectedTemplate?.company_logo_url}
                        onClose={() => setShowPreview(false)}
                    />
                )}
            </div>
        </div>
    );
};

export default FillTRFForm;
