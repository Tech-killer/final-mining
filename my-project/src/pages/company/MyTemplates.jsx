import React, { useState, useEffect } from 'react';
import { Edit2, Trash2, Eye, Plus, Copy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyTemplates = () => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://difi-lims.com/Harsh/backend';
    const navigate = useNavigate();

    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [companyId, setCompanyId] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [showViewModal, setShowViewModal] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    // Load user and fetch templates
    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            const user = JSON.parse(userStr);
            setCompanyId(user.company_id || user.id);
            fetchTemplates(user.company_id || user.id);
        } else {
            setError('User not authenticated. Please log in.');
            setTimeout(() => navigate('/login'), 2000);
        }
    }, [navigate]);

    const fetchTemplates = async (cId) => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/trf.php?action=get_templates`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (data.status === 'success' && data.templates) {
                // Filter templates for this company
                const companyTemplates = data.templates.filter(t => t.company_id === cId);
                setTemplates(companyTemplates);
            } else {
                setError(data.message || 'Failed to load templates');
            }
        } catch (err) {
            setError('Error loading templates: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTemplate = async (templateId) => {
        if (!window.confirm('Are you sure you want to delete this template? This action cannot be undone.')) {
            return;
        }

        setDeletingId(templateId);
        try {
            const response = await fetch(`${API_BASE_URL}/trf.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'delete_trf_template',
                    template_id: templateId
                })
            });

            const data = await response.json();

            if (data.status === 'success') {
                setTemplates(templates.filter(t => t.id !== templateId));
                setError('');
            } else {
                setError(data.message || 'Failed to delete template');
            }
        } catch (err) {
            setError('Error deleting template: ' + err.message);
        } finally {
            setDeletingId(null);
        }
    };

    const handleDuplicateTemplate = async (template) => {
        const newTemplateName = `${template.template_name} (Copy)`;
        
        try {
            const response = await fetch(`${API_BASE_URL}/trf.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'save_trf_template',
                    template_name: newTemplateName,
                    description: template.description,
                    company_id: template.company_id,
                    company_logo_url: template.company_logo_url,
                    format_sections: template.format_sections || [],
                    is_active: template.is_active
                })
            });

            const data = await response.json();

            if (data.status === 'success') {
                // Refresh templates list
                fetchTemplates(companyId);
                setError('');
            } else {
                setError(data.message || 'Failed to duplicate template');
            }
        } catch (err) {
            setError('Error duplicating template: ' + err.message);
        }
    };

    const filteredTemplates = templates.filter(template =>
        template.template_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        template.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 p-6">
                <div className="max-w-6xl mx-auto text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading templates...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-bold text-slate-900">My Templates</h1>
                        <p className="text-slate-600 mt-2">Manage your TRF templates</p>
                    </div>
                    <button
                        onClick={() => navigate('/dashboard/company/create-trf-template')}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                    >
                        <Plus size={20} />
                        Create New Template
                    </button>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                        {error}
                    </div>
                )}

                {/* Search Bar */}
                {templates.length > 0 && (
                    <div className="mb-6">
                        <input
                            type="text"
                            placeholder="Search templates..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3"
                        />
                    </div>
                )}

                {/* Templates Grid */}
                {filteredTemplates.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredTemplates.map((template) => (
                            <div
                                key={template.id}
                                className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden"
                            >
                                {/* Template Logo Header */}
                                <div className="h-40 bg-slate-100 flex items-center justify-center overflow-hidden border-b border-slate-200">
                                    {template.company_logo_url ? (
                                        <img
                                            src={template.company_logo_url}
                                            alt="Company Logo"
                                            className="h-32 w-auto object-contain"
                                        />
                                    ) : (
                                        <div className="text-slate-400 text-center">
                                            <p className="text-sm">No Logo</p>
                                        </div>
                                    )}
                                </div>

                                {/* Template Info */}
                                <div className="p-6">
                                    <h3 className="text-lg font-bold text-slate-900 truncate">
                                        {template.template_name}
                                    </h3>
                                    <p className="text-sm text-slate-600 mt-2 line-clamp-2">
                                        {template.description || 'No description provided'}
                                    </p>

                                    {/* Stats */}
                                    <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-slate-500">Sections</p>
                                            <p className="text-lg font-semibold text-slate-900">
                                                {template.format_sections ? template.format_sections.length : 0}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-slate-500">Fields</p>
                                            <p className="text-lg font-semibold text-slate-900">
                                                {template.format_sections
                                                    ? template.format_sections.reduce((sum, s) => sum + (s.fields ? s.fields.length : 0), 0)
                                                    : 0}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Created Date */}
                                    <p className="text-xs text-slate-500 mt-4">
                                        Created: {new Date(template.created_at).toLocaleDateString()}
                                    </p>

                                    {/* Status Badge */}
                                    <div className="mt-2">
                                        {template.is_active ? (
                                            <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                                                Active
                                            </span>
                                        ) : (
                                            <span className="inline-block px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">
                                                Inactive
                                            </span>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="mt-6 flex gap-2">
                                        <button
                                            onClick={() => {
                                                setSelectedTemplate(template);
                                                setShowViewModal(true);
                                            }}
                                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-blue-300 text-blue-600 rounded-lg hover:bg-blue-50 transition text-sm font-medium"
                                        >
                                            <Eye size={16} /> View
                                        </button>
                                        <button
                                            onClick={() => handleDuplicateTemplate(template)}
                                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-slate-300 text-slate-600 rounded-lg hover:bg-slate-50 transition text-sm font-medium"
                                        >
                                            <Copy size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteTemplate(template.id)}
                                            disabled={deletingId === template.id}
                                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition text-sm font-medium disabled:opacity-50"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-lg">
                        <div className="text-slate-400 mb-4">
                            <Plus size={48} className="mx-auto" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">No Templates Yet</h3>
                        <p className="text-slate-600 mb-6">Create your first TRF template to get started</p>
                        <button
                            onClick={() => navigate('/dashboard/company/create-trf-template')}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                        >
                            <Plus size={20} />
                            Create Template
                        </button>
                    </div>
                )}

                {/* View Template Modal */}
                {showViewModal && selectedTemplate && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto">
                            <div className="sticky top-0 bg-blue-600 text-white p-6 flex justify-between items-center">
                                <h2 className="text-2xl font-bold">{selectedTemplate.template_name}</h2>
                                <button
                                    onClick={() => setShowViewModal(false)}
                                    className="text-white hover:bg-blue-700 p-2 rounded-lg"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="p-6">
                                {selectedTemplate.company_logo_url && (
                                    <div className="mb-6 flex justify-center">
                                        <img
                                            src={selectedTemplate.company_logo_url}
                                            alt="Logo"
                                            className="h-24 object-contain"
                                        />
                                    </div>
                                )}

                                {selectedTemplate.description && (
                                    <div className="mb-6">
                                        <p className="text-sm font-semibold text-slate-600">Description</p>
                                        <p className="text-slate-900 mt-1">{selectedTemplate.description}</p>
                                    </div>
                                )}

                                {selectedTemplate.format_sections && selectedTemplate.format_sections.length > 0 && (
                                    <div className="space-y-4">
                                        <h3 className="font-semibold text-slate-900">Template Sections</h3>
                                        {selectedTemplate.format_sections.map((section, idx) => (
                                            <div key={idx} className="border-l-4 border-blue-500 pl-4">
                                                <h4 className="font-semibold text-slate-800">{section.name}</h4>
                                                <div className="mt-2 space-y-1">
                                                    {section.fields && section.fields.map((field, fIdx) => (
                                                        <div key={fIdx} className="text-sm text-slate-600">
                                                            <span className="font-medium">{field.label}</span>
                                                            <span className="text-xs text-slate-500 ml-2">({field.type})</span>
                                                            {field.required && <span className="text-red-600 ml-2">*</span>}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyTemplates;
