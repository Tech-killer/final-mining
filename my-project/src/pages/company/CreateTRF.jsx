import React, { useState } from 'react';
import { ChevronDown, Plus, Trash2, Save, AlertCircle, Eye } from 'lucide-react';
import TRFFormPreview from '../../component/TRFFormPreview';

const CreateTRF = () => {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://difi-lims.com/Harsh/backend';
    
    const [activeSection, setActiveSection] = useState('general');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPreview, setShowPreview] = useState(false);
    
    // Main form data - trf_data table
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

    // Sample details - trf_sample_details table
    const [samples, setSamples] = useState([{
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
    }]);

    // Handle general form input changes
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Auto-update number of samples
        if (name === 'no_of_samples') {
            const numSamples = parseInt(value) || 0;
            if (numSamples > samples.length) {
                // Add new samples
                for (let i = samples.length; i < numSamples; i++) {
                    setSamples(prev => [...prev, {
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
                    }]);
                }
            } else if (numSamples < samples.length) {
                // Remove samples
                setSamples(prev => prev.slice(0, numSamples));
            }
        }
    };

    // Handle sample detail changes
    const handleSampleChange = (index, field, value) => {
        setSamples(prev => {
            const newSamples = [...prev];
            newSamples[index] = {
                ...newSamples[index],
                [field]: value
            };
            return newSamples;
        });
    };

    // Add new sample
    const addSample = () => {
        setSamples(prev => [...prev, {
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
        }]);
        setFormData(prev => ({
            ...prev,
            no_of_samples: samples.length + 1
        }));
    };

    // Remove sample
    const removeSample = (index) => {
        setSamples(prev => prev.filter((_, i) => i !== index));
        setFormData(prev => ({
            ...prev,
            no_of_samples: Math.max(0, samples.length - 1)
        }));
    };

    // Utility function to validate email
    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    // Utility function to validate phone number
    const isValidPhone = (phone) => {
        const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
        return phone ? phoneRegex.test(phone) : true; // Optional field
    };

    // Utility function to validate pincode
    const isValidPincode = (pincode) => {
        const pincodeRegex = /^\d{6}$/;
        return pincode ? pincodeRegex.test(pincode) : true; // Optional field
    };

    // Utility function to sanitize form input
    const sanitizeData = (data) => {
        const sanitized = { ...data };
        Object.keys(sanitized).forEach(key => {
            if (typeof sanitized[key] === 'string') {
                sanitized[key] = sanitized[key].trim();
            }
        });
        return sanitized;
    };

    // Submit form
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

        // Validate all samples have required quantity
        const invalidSample = samples.find(s => {
            if (s.material_name.trim() && !s.quantity_of_sample) {
                return true;
            }
            if (s.quantity_of_sample && parseFloat(s.quantity_of_sample) <= 0) {
                return true;
            }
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
                trf_data: sanitizeData(formData),
                samples: samples.map(s => sanitizeData(s))
            };

            const response = await fetch(`${API_BASE_URL}/trf.php?action=create_trf`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(submitData)
            });

            const data = await response.json();

            if (data.status === 'success') {
                setSuccess('TRF created successfully!');
                // Reset form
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
                    remarks: ''
                }));
                setSamples([{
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
                }]);
            } else {
                setError(data.message || 'Failed to create TRF');
            }
        } catch (err) {
            setError('Error creating TRF: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const SectionHeader = ({ title, id, hasError }) => (
        <button
            onClick={() => setActiveSection(activeSection === id ? null : id)}
            className="w-full bg-gradient-to-r from-slate-50 to-slate-100 border-l-4 border-blue-500 p-4 rounded-lg flex items-center justify-between hover:bg-slate-100 transition-colors"
        >
            <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
            <ChevronDown 
                size={20} 
                className={`text-slate-600 transition-transform ${activeSection === id ? 'rotate-180' : ''}`}
            />
        </button>
    );

    const FormField = ({ label, name, type = 'text', value, onChange, required, placeholder, options }) => (
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {type === 'select' ? (
                <select
                    name={name}
                    value={value}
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
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    maxLength={500}
                    rows="3"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
            ) : type === 'email' ? (
                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    maxLength={100}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            ) : type === 'tel' ? (
                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    maxLength={15}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            ) : type === 'number' ? (
                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    min={name === 'pincode' || name === 'no_of_samples' ? '0' : undefined}
                    max={name === 'pincode' ? '999999' : undefined}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            ) : (
                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    maxLength={100}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Create Test Request Form (TRF)</h1>
                    <p className="text-slate-600">Fill in all required fields to create a new TRF</p>
                </div>

                {/* Alerts */}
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

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* General Information Section */}
                    <div className="bg-white rounded-xl shadow-sm">
                        <SectionHeader 
                            title="General Information" 
                            id="general"
                        />
                        {activeSection === 'general' && (
                            <div className="p-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    label="TRF Number"
                                    name="trf_no"
                                    value={formData.trf_no}
                                    onChange={handleFormChange}
                                    required
                                    placeholder="e.g., TRF-2025-001"
                                />
                                <FormField
                                    label="TRF Date"
                                    name="trf_date"
                                    type="date"
                                    value={formData.trf_date}
                                    onChange={handleFormChange}
                                    required
                                />
                                <div className="md:col-span-2">
                                    <FormField
                                        label="Sample Particulars"
                                        name="sample_particulars"
                                        type="textarea"
                                        value={formData.sample_particulars}
                                        onChange={handleFormChange}
                                        placeholder="Describe the sample particulars..."
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Customer Information Section */}
                    <div className="bg-white rounded-xl shadow-sm">
                        <SectionHeader 
                            title="Customer Information" 
                            id="customer"
                        />
                        {activeSection === 'customer' && (
                            <div className="p-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    label="Customer Name"
                                    name="customer_name"
                                    value={formData.customer_name}
                                    onChange={handleFormChange}
                                    required
                                />
                                <FormField
                                    label="Contact Number"
                                    name="customer_contact_no"
                                    value={formData.customer_contact_no}
                                    onChange={handleFormChange}
                                    type="tel"
                                />
                                <div className="md:col-span-2">
                                    <FormField
                                        label="Customer Address"
                                        name="customer_address"
                                        type="textarea"
                                        value={formData.customer_address}
                                        onChange={handleFormChange}
                                    />
                                </div>
                                <FormField
                                    label="Landmark"
                                    name="landmark"
                                    value={formData.landmark}
                                    onChange={handleFormChange}
                                />
                                <FormField
                                    label="Area"
                                    name="area"
                                    value={formData.area}
                                    onChange={handleFormChange}
                                />
                                <FormField
                                    label="City"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleFormChange}
                                />
                                <FormField
                                    label="State"
                                    name="state"
                                    value={formData.state}
                                    onChange={handleFormChange}
                                />
                                <FormField
                                    label="Pin Code"
                                    name="pincode"
                                    type="number"
                                    value={formData.pincode}
                                    onChange={handleFormChange}
                                />
                                <FormField
                                    label="Alternate Contact Number"
                                    name="customer_alternate_no"
                                    value={formData.customer_alternate_no}
                                    onChange={handleFormChange}
                                    type="tel"
                                />
                                <FormField
                                    label="Email ID"
                                    name="customer_email_id"
                                    type="email"
                                    value={formData.customer_email_id}
                                    onChange={handleFormChange}
                                />
                            </div>
                        )}
                    </div>

                    {/* Sample Details Section */}
                    <div className="bg-white rounded-xl shadow-sm">
                        <div className="p-6 border-b border-slate-200">
                            <div className="flex items-center justify-between mb-4">
                                <SectionHeader 
                                    title={`Sample Details (${samples.length})`}
                                    id="samples"
                                />
                                <button
                                    type="button"
                                    onClick={addSample}
                                    className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                                >
                                    <Plus size={18} />
                                    Add Sample
                                </button>
                            </div>
                        </div>

                        {activeSection === 'samples' && (
                            <div className="p-6 border-t border-slate-200 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        label="Number of Samples"
                                        name="no_of_samples"
                                        type="number"
                                        value={formData.no_of_samples}
                                        onChange={handleFormChange}
                                    />
                                </div>

                                {/* Landscape Table View for Multiple Samples */}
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
                                                    <tr key={index} className="border-t border-slate-200 hover:bg-slate-50 transition-colors">
                                                        <td className="p-2 font-medium text-slate-900">{index + 1}</td>
                                                        <td className="p-2">
                                                            <input
                                                                type="text"
                                                                value={sample.sample_details}
                                                                onChange={(e) => handleSampleChange(index, 'sample_details', e.target.value)}
                                                                maxLength={100}
                                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                                placeholder="Powder/Liquid"
                                                            />
                                                        </td>
                                                        <td className="p-2">
                                                            <input
                                                                type="text"
                                                                value={sample.inspection_place}
                                                                onChange={(e) => handleSampleChange(index, 'inspection_place', e.target.value)}
                                                                maxLength={100}
                                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                                placeholder="Place"
                                                            />
                                                        </td>
                                                        <td className="p-2">
                                                            <input
                                                                type="date"
                                                                value={sample.date_of_sampling}
                                                                onChange={(e) => handleSampleChange(index, 'date_of_sampling', e.target.value)}
                                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                            />
                                                        </td>
                                                        <td className="p-2">
                                                            <input
                                                                type="text"
                                                                value={sample.material_name}
                                                                onChange={(e) => handleSampleChange(index, 'material_name', e.target.value)}
                                                                maxLength={100}
                                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                                placeholder="Coal"
                                                            />
                                                        </td>
                                                        <td className="p-2">
                                                            <input
                                                                type="number"
                                                                value={sample.quantity_of_sample}
                                                                onChange={(e) => handleSampleChange(index, 'quantity_of_sample', e.target.value)}
                                                                min={0}
                                                                step={0.01}
                                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                                placeholder="100"
                                                            />
                                                        </td>
                                                        <td className="p-2">
                                                            <select
                                                                value={sample.quantity_unit}
                                                                onChange={(e) => handleSampleChange(index, 'quantity_unit', e.target.value)}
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
                                                                onChange={(e) => handleSampleChange(index, 'particle_size', e.target.value)}
                                                                maxLength={50}
                                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                                placeholder="100 micron"
                                                            />
                                                        </td>
                                                        <td className="p-2">
                                                            <select
                                                                value={sample.sample_condition}
                                                                onChange={(e) => handleSampleChange(index, 'sample_condition', e.target.value)}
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
                                                                onChange={(e) => handleSampleChange(index, 'sample_identification', e.target.value)}
                                                                maxLength={50}
                                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                                placeholder="ID"
                                                            />
                                                        </td>
                                                        <td className="p-2">
                                                            <select
                                                                value={sample.sample_to_be_returned}
                                                                onChange={(e) => handleSampleChange(index, 'sample_to_be_returned', e.target.value)}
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
                                                                onChange={(e) => handleSampleChange(index, 'testing_particulars', e.target.value)}
                                                                maxLength={200}
                                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                                placeholder="Particulars"
                                                            />
                                                        </td>
                                                        <td className="p-2">
                                                            <input
                                                                type="text"
                                                                value={sample.test_method}
                                                                onChange={(e) => handleSampleChange(index, 'test_method', e.target.value)}
                                                                maxLength={100}
                                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                                placeholder="IS 1350"
                                                            />
                                                        </td>
                                                        <td className="p-2">
                                                            <input
                                                                type="text"
                                                                value={sample.test_parameter}
                                                                onChange={(e) => handleSampleChange(index, 'test_parameter', e.target.value)}
                                                                maxLength={100}
                                                                className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                                placeholder="Moisture"
                                                            />
                                                        </td>
                                                        <td className="p-2 text-center">
                                                            {samples.length > 1 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeSample(index)}
                                                                    className="text-red-600 hover:bg-red-50 p-1 rounded transition-colors inline-flex items-center justify-center"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Individual Sample Detail View (Optional - for detailed entry) */}
                                <div className="mt-8 border-t pt-8">
                                    <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                                        <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
                                        Detailed View (Optional)
                                    </h3>
                                    <div className="bg-slate-50 p-4 rounded-lg text-slate-600 text-sm">
                                        <p>You can edit all sample details in the table above. For more detailed information about each sample, expand the table horizontally by scrolling.</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Testing & Remarks Section */}
                    <div className="bg-white rounded-xl shadow-sm">
                        <SectionHeader 
                            title="Testing & Remarks" 
                            id="testing"
                        />
                        {activeSection === 'testing' && (
                            <div className="p-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    label="Sample Accepted By"
                                    name="sample_accepted_by"
                                    value={formData.sample_accepted_by}
                                    onChange={handleFormChange}
                                />
                                <FormField
                                    label="Sample Receiving Date"
                                    name="sample_receiving_date"
                                    type="date"
                                    value={formData.sample_receiving_date}
                                    onChange={handleFormChange}
                                />
                                <FormField
                                    label="Probable Reporting Date"
                                    name="probable_reporting_date"
                                    type="date"
                                    value={formData.probable_reporting_date}
                                    onChange={handleFormChange}
                                />
                                <FormField
                                    label="Conformity"
                                    name="conformity"
                                    type="select"
                                    value={formData.conformity}
                                    onChange={handleFormChange}
                                    options={['Satisfactory', 'Unsatisfactory', 'Conditional']}
                                />
                                <FormField
                                    label="Interpretation"
                                    name="interpretation"
                                    type="select"
                                    value={formData.interpretation}
                                    onChange={handleFormChange}
                                    options={['Accept', 'Reject', 'Review']}
                                />
                                <div className="md:col-span-2">
                                    <FormField
                                        label="Remarks"
                                        name="remarks"
                                        type="textarea"
                                        value={formData.remarks}
                                        onChange={handleFormChange}
                                        placeholder="Any additional remarks..."
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end gap-4">
                        <button
                            type="reset"
                            className="px-6 py-2.5 border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                            Reset
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowPreview(true)}
                            className="flex items-center gap-2 px-6 py-2.5 border border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                        >
                            <Eye size={18} />
                            Preview Form
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin">⏳</div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={18} />
                                    Save TRF
                                </>
                            )}
                        </button>
                    </div>

                    {/* Preview Modal */}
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

export default CreateTRF;
