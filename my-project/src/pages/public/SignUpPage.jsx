import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Check, ChevronRight, ChevronLeft, Building, User, Beaker } from 'lucide-react';

const steps = [
    { id: 1, name: "Account" },
    { id: 2, name: "Profile" },
    { id: 3, name: "Plan" },
];

const SignUpPage = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        userType: 'company', // company | expert
        companyName: '',
        companyType: 'Industrial Company', // Industrial | Lab | Research
        logo: null,
        plan: 'Basic',
        email: '',
        password: '',
        name: ''
    });

    const handleNext = () => {
        if (currentStep < 3) setCurrentStep(c => c + 1);
        else {
            // Complete Signup Simulation
            console.log("Form Submitted", formData);
            const dashboardRoute = formData.userType === 'company' ? '/dashboard/company' :
                formData.userType === 'expert' ? '/dashboard/professor' : '/dashboard/admin';
            navigate(dashboardRoute);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) setCurrentStep(c => c - 1);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFormData(prev => ({ ...prev, logo: e.target.files[0] }));
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
                    Create your account
                </h2>
                <p className="mt-2 text-center text-sm text-slate-600">
                    Or <a href="/login" className="font-medium text-blue-600 hover:text-blue-500">sign in to existing account</a>
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
                <div className="bg-white py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-slate-100">

                    {/* Progress Bar */}
                    <div className="mb-8">
                        <div className="flex justify-between items-center relative">
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 -z-10 rounded-full"></div>
                            <div
                                className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 -z-10 rounded-full transition-all duration-300"
                                style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                            ></div>
                            {steps.map((step) => (
                                <div key={step.id} className={`flex flex-col items-center bg-white px-2`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 ${currentStep >= step.id ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 text-slate-500'
                                        }`}>
                                        {currentStep > step.id ? <Check size={16} /> : step.id}
                                    </div>
                                    <span className="text-xs mt-1 text-slate-500 font-medium">{step.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            {currentStep === 1 && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700">Account Type</label>
                                        <div className="mt-2 grid grid-cols-2 gap-3">
                                            <div
                                                onClick={() => setFormData(p => ({ ...p, userType: 'company' }))}
                                                className={`cursor-pointer border rounded-lg p-4 flex items-center justify-center space-x-2 transition ${formData.userType === 'company' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-300 hover:border-blue-400'}`}
                                            >
                                                <Building size={20} />
                                                <span className="font-medium">Company</span>
                                            </div>
                                            <div
                                                onClick={() => setFormData(p => ({ ...p, userType: 'expert' }))}
                                                className={`cursor-pointer border rounded-lg p-4 flex items-center justify-center space-x-2 transition ${formData.userType === 'expert' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-300 hover:border-blue-400'}`}
                                            >
                                                <Beaker size={20} />
                                                <span className="font-medium">Professor/Lab</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700">Full Name</label>
                                        <input 
                                            type="text" 
                                            name="name" 
                                            value={formData.name} 
                                            onChange={handleChange}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleNext();
                                                }
                                            }}
                                            className="mt-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border" 
                                            placeholder="John Doe" 
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700">Email address</label>
                                        <input 
                                            type="email" 
                                            name="email" 
                                            value={formData.email} 
                                            onChange={handleChange}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleNext();
                                                }
                                            }}
                                            className="mt-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border" 
                                            placeholder="john@example.com" 
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700">Password</label>
                                        <input 
                                            type="password" 
                                            name="password" 
                                            value={formData.password} 
                                            onChange={handleChange}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleNext();
                                                }
                                            }}
                                            className="mt-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border" 
                                            placeholder="••••••••" 
                                        />
                                    </div>
                                </div>
                            )}

                            {currentStep === 2 && (
                                <div className="space-y-6">
                                    {formData.userType === 'company' ? (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700">Company Name</label>
                                                <input 
                                                    type="text" 
                                                    name="companyName" 
                                                    value={formData.companyName} 
                                                    onChange={handleChange}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleNext();
                                                        }
                                                    }}
                                                    className="mt-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border" 
                                                    placeholder="Acme Industries" 
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700">Company Type</label>
                                                <select 
                                                    name="companyType" 
                                                    value={formData.companyType} 
                                                    onChange={handleChange}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleNext();
                                                        }
                                                    }}
                                                    className="mt-1 block w-full border-slate-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border">
                                                    <option>Industrial Company</option>
                                                    <option>Testing Lab</option>
                                                    <option>Research Institute</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700">Company Logo</label>
                                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:bg-slate-50 transition cursor-pointer relative">
                                                    <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} />
                                                    <div className="space-y-1 text-center">
                                                        {formData.logo ? (
                                                            <div className="text-blue-600 font-medium">{formData.logo.name}</div>
                                                        ) : (
                                                            <>
                                                                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                                                                <div className="flex text-sm text-gray-600">
                                                                    <span className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
                                                                        Upload a file
                                                                    </span>
                                                                    <p className="pl-1">or drag and drop</p>
                                                                </div>
                                                                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-center py-10 text-slate-500">
                                            Additional details for Professor/Lab would go here.
                                        </div>
                                    )}
                                </div>
                            )}

                            {currentStep === 3 && (
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium text-slate-900">Select Subscription Plan</h3>
                                    <div className="space-y-3">
                                        {['Basic', 'Professional', 'Enterprise'].map((plan) => (
                                            <div
                                                key={plan}
                                                onClick={() => setFormData(p => ({ ...p, plan }))}
                                                className={`relative rounded-lg border p-4 cursor-pointer flex justify-between items-center transition ${formData.plan === plan ? 'border-blue-600 ring-1 ring-blue-600 bg-blue-50' : 'border-slate-300 hover:border-blue-300'}`}
                                            >
                                                <div className="flex items-center">
                                                    <div className={`h-4 w-4 rounded-full border border-slate-300 flex items-center justify-center mr-3 ${formData.plan === plan ? 'bg-blue-600 border-blue-600' : ''}`}>
                                                        {formData.plan === plan && <div className="h-2 w-2 rounded-full bg-white"></div>}
                                                    </div>
                                                    <span className="font-medium text-slate-900">{plan}</span>
                                                </div>
                                                <span className="text-sm text-slate-500">
                                                    {plan === 'Basic' ? '$0/mo' : plan === 'Professional' ? '$49/mo' : 'Custom'}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    <div className="mt-8 flex justify-between">
                        <button
                            onClick={handleBack}
                            disabled={currentStep === 1}
                            className={`flex items-center px-4 py-2 border border-slate-300 text-sm font-medium rounded-md text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${currentStep === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <ChevronLeft size={16} className="mr-1" /> Back
                        </button>
                        <button
                            onClick={handleNext}
                            className="flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            {currentStep === 3 ? 'Complete Setup' : 'Next'} <ChevronRight size={16} className="ml-1" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignUpPage;
