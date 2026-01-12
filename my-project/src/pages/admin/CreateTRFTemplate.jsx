import React, { useState } from 'react';
import { Plus, Trash2, Save, X, Upload } from 'lucide-react';

const CreateTRFTemplate = () => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://difi-lims.com/Harsh/backend';
    
    // Validation function
    const sanitizeInput = (input) => {
        return typeof input === 'string' ? input.trim() : input;
    };

    const isValidFieldName = (name) => {
        // Allow only alphanumeric and underscores
        return /^[a-zA-Z0-9_]{1,50}$/.test(name);
    };
    
    const [templateData, setTemplateData] = useState({
        template_name: '',
        company_id: '',
        description: '',
        company_logo_url: '',
        format_sections: [],
        required_fields: [],
        field_validations: {},
        is_active: true
    });

    const [logoPreview, setLogoPreview] = useState(null);
    const [uploadingLogo, setUploadingLogo] = useState(false);

    const [sections, setSections] = useState([
        {
            id: 1,
            name: 'Document Information',
            fields: [
                { name: 'trf_no', label: 'TRF Number', type: 'text', required: true, readonly: true },
                { name: 'trf_date', label: 'TRF Date', type: 'date', required: true, readonly: true },
                { name: 'document_no', label: 'Document No', type: 'text', required: false },
                { name: 'issue_no', label: 'Issue No', type: 'text', required: false },
                { name: 'issue_date', label: 'Issue Date', type: 'date', required: false }
            ]
        }
    ]);

    const [newField, setNewField] = useState({
        name: '',
        label: '',
        type: 'text',
        required: false,
        readonly: false,
        sectionId: 1
    });

    const [newSection, setNewSection] = useState({
        name: '',
        displayOrder: sections.length + 1
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const fieldTypes = [
        'text', 'email', 'number', 'date', 'datetime-local',
        'textarea', 'select', 'checkbox', 'radio', 'file'
    ];

    // Add new section
    const handleAddSection = () => {
        const sectionName = sanitizeInput(newSection.name);
        
        if (!sectionName) {
            setError('Section name is required');
            return;
        }

        if (sectionName.length > 100) {
            setError('Section name must be less than 100 characters');
            return;
        }

        const newSectionObj = {
            id: Math.max(...sections.map(s => s.id), 0) + 1,
            name: sectionName,
            fields: [],
            displayOrder: newSection.displayOrder
        };

        setSections([...sections, newSectionObj]);
        setNewSection({ name: '', displayOrder: sections.length + 2 });
        setError('');
    };

    // Delete section
    const handleDeleteSection = (id) => {
        if (sections.length === 1) {
            setError('At least one section is required');
            return;
        }
        setSections(sections.filter(s => s.id !== id));
    };

    // Add field to section
    const handleAddField = () => {
        const fieldName = sanitizeInput(newField.name);
        const fieldLabel = sanitizeInput(newField.label);

        if (!fieldName || !fieldLabel) {
            setError('Field name and label are required');
            return;
        }

        if (!isValidFieldName(fieldName)) {
            setError('Field name must contain only letters, numbers, and underscores (max 50 characters)');
            return;
        }

        if (fieldLabel.length > 100) {
            setError('Field label must be less than 100 characters');
            return;
        }

        setSections(sections.map(section => {
            if (section.id === newField.sectionId) {
                return {
                    ...section,
                    fields: [...section.fields, {
                        ...newField,
                        name: fieldName,
                        label: fieldLabel,
                        id: Date.now()
                    }]
                };
            }
            return section;
        }));

        setNewField({
            name: '',
            label: '',
            type: 'text',
            required: false,
            readonly: false,
            sectionId: newField.sectionId
        });
        setError('');
    };

    // Delete field from section
    const handleDeleteField = (sectionId, fieldId) => {
        setSections(sections.map(section => {
            if (section.id === sectionId) {
                return {
                    ...section,
                    fields: section.fields.filter(f => f.id !== fieldId)
                };
            }
            return section;
        }));
    };

    // Handle logo upload
    const handleLogoUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            setLogoPreview(event.target.result);
        };
        reader.readAsDataURL(file);

        setUploadingLogo(true);
        try {
            const formData = new FormData();
            formData.append('logo', file);
            formData.append('action', 'upload_logo');

            const response = await fetch(`${API_BASE_URL}/trf.php?action=upload_logo`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.status === 'success') {
                setTemplateData(prev => ({
                    ...prev,
                    company_logo_url: data.logo_url
                }));
                setSuccess('Logo uploaded successfully');
            } else {
                setError(data.message || 'Failed to upload logo');
            }
        } catch (err) {
            setError('Error uploading logo: ' + err.message);
        } finally {
            setUploadingLogo(false);
        }
    };

    // Save template
    const handleSaveTemplate = async (e) => {
        e.preventDefault();

        const templateName = sanitizeInput(templateData.template_name);

        if (!templateName) {
            setError('Template name is required');
            return;
        }

        if (templateName.length > 100) {
            setError('Template name must be less than 100 characters');
            return;
        }

        if (sections.length === 0) {
            setError('At least one section is required');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                action: 'save_trf_template',
                template_name: templateName,
                description: sanitizeInput(templateData.description),
                company_id: templateData.company_id,
                company_logo_url: templateData.company_logo_url,
                format_sections: sections,
                is_active: templateData.is_active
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
                setSuccess(`Template "${templateData.template_name}" created successfully!`);
                // Reset form
                setTemplateData({
                    template_name: '',
                    company_id: '',
                    description: '',
                    format_sections: sections,
                    required_fields: [],
                    field_validations: {},
                    is_active: true
                });
                setTimeout(() => window.history.back(), 2000);
            } else {
                setError(data.message || 'Failed to save template');
            }
        } catch (err) {
            setError('Error saving template: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-slate-900">Create TRF Template</h1>
                    <p className="text-slate-600 mt-2">Define the format and structure for Test Request Forms</p>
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

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Panel - Template Settings */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow p-6 sticky top-6">
                            <h2 className="text-lg font-bold text-slate-900 mb-4">Template Settings</h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Template Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={templateData.template_name}
                                        onChange={(e) => setTemplateData({ ...templateData, template_name: e.target.value })}
                                        placeholder="e.g., Coal Quality Testing"
                                        className="block w-full rounded-md border border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Company ID
                                    </label>
                                    <input
                                        type="text"
                                        value={templateData.company_id}
                                        onChange={(e) => setTemplateData({ ...templateData, company_id: e.target.value })}
                                        placeholder="Optional: Link to specific company"
                                        className="block w-full rounded-md border border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Description
                                    </label>
                                    <textarea
                                        value={templateData.description}
                                        onChange={(e) => setTemplateData({ ...templateData, description: e.target.value })}
                                        placeholder="Describe the purpose of this template..."
                                        rows="4"
                                        className="block w-full rounded-md border border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2"
                                    />
                                </div>

                                {/* Logo Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Company Logo
                                    </label>
                                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:border-blue-500 transition">
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/gif,image/webp"
                                            onChange={handleLogoUpload}
                                            disabled={uploadingLogo}
                                            className="hidden"
                                            id="logo-input"
                                        />
                                        <label htmlFor="logo-input" className="cursor-pointer">
                                            {logoPreview || templateData.company_logo_url ? (
                                                <div className="space-y-2">
                                                    <img
                                                        src={logoPreview || templateData.company_logo_url}
                                                        alt="Logo"
                                                        className="w-24 h-24 mx-auto object-contain"
                                                    />
                                                    <p className="text-xs text-slate-600">Click to change</p>
                                                    {templateData.company_logo_url && (
                                                        <p className="text-xs text-green-600">✓ Uploaded</p>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    <Upload size={32} className="mx-auto text-slate-400" />
                                                    <p className="text-sm text-slate-600">Click to upload logo</p>
                                                    <p className="text-xs text-slate-500">JPG, PNG, GIF, WebP (max 5MB)</p>
                                                </div>
                                            )}
                                        </label>
                                    </div>
                                    {uploadingLogo && <p className="text-sm text-blue-600 mt-2">Uploading...</p>}
                                </div>

                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={templateData.is_active}
                                        onChange={(e) => setTemplateData({ ...templateData, is_active: e.target.checked })}
                                        className="rounded border-slate-300"
                                    />
                                    <span className="text-sm font-medium text-slate-700">Active</span>
                                </label>

                                <div className="pt-4 border-t">
                                    <p className="text-xs text-slate-500 mb-2">Sections: {sections.length}</p>
                                    <p className="text-xs text-slate-500">
                                        Total Fields: {sections.reduce((sum, s) => sum + s.fields.length, 0)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Panel - Sections and Fields */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Add New Section */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-bold text-slate-900 mb-4">Add New Section</h3>
                            <div className="flex gap-3">
                                <input
                                    type="text"
                                    value={newSection.name}
                                    onChange={(e) => setNewSection({ ...newSection, name: e.target.value })}
                                    maxLength={100}
                                    placeholder="Section name (e.g., Customer Information)"
                                    className="flex-1 rounded-md border border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2"
                                />
                                <button
                                    onClick={handleAddSection}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                                >
                                    <Plus size={18} /> Add Section
                                </button>
                            </div>
                        </div>

                        {/* Sections List */}
                        {sections.map((section, idx) => (
                            <div key={section.id} className="bg-white rounded-lg shadow">
                                {/* Section Header */}
                                <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-gradient-to-r from-blue-50 to-transparent">
                                    <div>
                                        <h4 className="text-lg font-bold text-slate-900">{section.name}</h4>
                                        <p className="text-sm text-slate-600 mt-1">{section.fields.length} fields</p>
                                    </div>
                                    {sections.length > 1 && (
                                        <button
                                            onClick={() => handleDeleteSection(section.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    )}
                                </div>

                                {/* Fields List */}
                                <div className="p-6">
                                    {section.fields.length > 0 ? (
                                        <div className="space-y-3 mb-6">
                                            {section.fields.map((field) => (
                                                <div
                                                    key={field.id}
                                                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
                                                >
                                                    <div className="flex-1">
                                                        <p className="font-medium text-slate-900">{field.label}</p>
                                                        <div className="flex gap-3 mt-1 text-xs text-slate-600">
                                                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                                                {field.type}
                                                            </span>
                                                            {field.required && (
                                                                <span className="bg-red-100 text-red-800 px-2 py-1 rounded">
                                                                    Required
                                                                </span>
                                                            )}
                                                            {field.readonly && (
                                                                <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded">
                                                                    Read-only
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => handleDeleteField(section.id, field.id)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-slate-500 text-sm mb-6">No fields added yet</p>
                                    )}

                                    {/* Add Field to Section */}
                                    <div className="border-t pt-6">
                                        <h5 className="font-semibold text-slate-800 mb-3">Add Field to this Section</h5>
                                        {newField.sectionId === section.id && (
                                            <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200 mb-4">
                                                <input
                                                    type="text"
                                                    value={newField.name}
                                                    onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                                                    placeholder="Field name (internal, e.g., customer_name)"
                                                    className="block w-full rounded-md border border-slate-300 p-2 text-sm"
                                                />
                                                <input
                                                    type="text"
                                                    value={newField.label}
                                                    onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                                                    placeholder="Field label (displayed to user)"
                                                    className="block w-full rounded-md border border-slate-300 p-2 text-sm"
                                                />
                                                <select
                                                    value={newField.type}
                                                    onChange={(e) => setNewField({ ...newField, type: e.target.value })}
                                                    className="block w-full rounded-md border border-slate-300 p-2 text-sm"
                                                >
                                                    {fieldTypes.map(t => (
                                                        <option key={t} value={t}>{t}</option>
                                                    ))}
                                                </select>
                                                <div className="flex gap-4">
                                                    <label className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={newField.required}
                                                            onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                                                            className="rounded border-slate-300"
                                                        />
                                                        <span className="text-sm">Required</span>
                                                    </label>
                                                    <label className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={newField.readonly}
                                                            onChange={(e) => setNewField({ ...newField, readonly: e.target.checked })}
                                                            className="rounded border-slate-300"
                                                        />
                                                        <span className="text-sm">Read-only</span>
                                                    </label>
                                                </div>
                                                <button
                                                    onClick={handleAddField}
                                                    className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                                                >
                                                    Add This Field
                                                </button>
                                            </div>
                                        )}
                                        {newField.sectionId !== section.id && (
                                            <button
                                                onClick={() => setNewField({ ...newField, sectionId: section.id })}
                                                className="flex items-center gap-2 px-3 py-2 text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition text-sm"
                                            >
                                                <Plus size={16} /> Add Field
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex gap-3">
                    <button
                        onClick={() => window.history.back()}
                        className="px-6 py-3 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSaveTemplate}
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
                    >
                        <Save size={20} />
                        {loading ? 'Saving...' : 'Save Template'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateTRFTemplate;
