import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, AlertCircle, CheckCircle, Clock } from 'lucide-react';

const LoginPage = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [step, setStep] = useState('email'); // email, otp, success
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [userData, setUserData] = useState(null);
    const [otpTimer, setOtpTimer] = useState(0);

    const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://difi-lims.com/Harsh/backend';

    // Request OTP
    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('email', email);

            const response = await fetch(`${API_BASE_URL}/send_otp_simple.php`, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (data.status === 'success') {
                setStep('otp');
                setOtpTimer(300); // 5 minutes
                startOtpTimer();
                setError('');
            } else {
                setError(data.message || 'Failed to send OTP');
            }
        } catch (err) {
            setError('Network error. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Start OTP countdown timer
    const startOtpTimer = () => {
        const interval = setInterval(() => {
            setOtpTimer((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    // Verify OTP
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('email', email);
            formData.append('otp', otp);

            const response = await fetch(`${API_BASE_URL}/verify_otp_simple.php`, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (data.status === 'success') {
                setUserData(data);
                setStep('success');
                
                // Store user data in localStorage
                localStorage.setItem('user', JSON.stringify({
                    name: data.name,
                    email: email,
                    role: data.role,
                    hid: data.hid,
                    accountStatus: data.accountStatus,
                    expireAt: data.expireAt,
                    daysUntilExpiry: data.daysUntilExpiry
                }));

                // Redirect based on role
                setTimeout(() => {
                    if (data.role === 'admin') {
                        navigate('/dashboard/admin');
                    } else if (data.role === 'professor') {
                        navigate('/dashboard/professor');
                    } else if (data.role === 'company_owner') {
                        navigate('/dashboard/company');
                    } else {
                        navigate('/dashboard/recipient');
                    }
                }, 2000);
            } else {
                setError(data.message || 'OTP verification failed');
            }
        } catch (err) {
            setError('Network error. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Format timer
    const formatTimer = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
                    {step === 'success' ? '✓ Login Successful' : 'Sign in to your account'}
                </h2>
                <p className="mt-2 text-center text-sm text-slate-600">
                    {step === 'email' && (
                        <>
                            Or <Link to="/signup" className="font-medium text-blue-600 hover:text-blue-500">start your free trial</Link>
                        </>
                    )}
                    {step === 'otp' && 'Enter the OTP sent to your email'}
                    {step === 'success' && 'Redirecting to your dashboard...'}
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-slate-100">
                    
                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
                            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}

                    {/* Success Message */}
                    {step === 'success' && userData && (
                        <div className="space-y-4">
                            <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
                                <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                                <div className="text-sm text-green-700">
                                    <p className="font-medium">Welcome back, {userData.name}!</p>
                                    <p className="text-xs mt-1">Account Status: {userData.accountStatus}</p>
                                </div>
                            </div>

                            {userData.daysUntilExpiry !== null && userData.daysUntilExpiry <= 30 && (
                                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex gap-3">
                                    <Clock className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm text-yellow-700">
                                        Your subscription expires in <strong>{userData.daysUntilExpiry} days</strong>
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Email Step */}
                    {step === 'email' && (
                        <form className="space-y-6" onSubmit={handleSendOtp}>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                                    Email address
                                </label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Mail className="h-5 w-5 text-slate-400" />
                                    </div>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && email && !loading) {
                                                handleSendOtp(e);
                                            }
                                        }}
                                        className="block w-full pl-10 sm:text-sm border-slate-300 rounded-md p-2 border focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="you@company.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={loading || !email}
                                    className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                >
                                    {loading ? 'Sending OTP...' : 'Send OTP'}
                                    {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* OTP Step */}
                    {step === 'otp' && (
                        <form className="space-y-6" onSubmit={handleVerifyOtp}>
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-sm text-blue-700">
                                    <strong>OTP sent to:</strong> {email}
                                </p>
                            </div>

                            <div>
                                <label htmlFor="otp" className="block text-sm font-medium text-slate-700">
                                    Enter OTP (6 digits)
                                </label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-slate-400" />
                                    </div>
                                    <input
                                        id="otp"
                                        name="otp"
                                        type="text"
                                        required
                                        maxLength="6"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && otp.length === 6 && otpTimer > 0 && !loading) {
                                                handleVerifyOtp(e);
                                            }
                                        }}
                                        className="block w-full pl-10 sm:text-sm border-slate-300 rounded-md p-2 border focus:ring-blue-500 focus:border-blue-500 text-center text-2xl tracking-widest"
                                        placeholder="000000"
                                        autoFocus
                                    />
                                </div>
                                <p className="mt-2 text-xs text-slate-500">
                                    {otpTimer > 0 ? (
                                        <span>OTP expires in <strong>{formatTimer(otpTimer)}</strong></span>
                                    ) : (
                                        <span className="text-red-600">OTP expired. Request a new one.</span>
                                    )}
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStep('email');
                                        setOtp('');
                                        setError('');
                                    }}
                                    disabled={loading}
                                    className="flex-1 py-2 px-4 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Back
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || otp.length !== 6 || otpTimer === 0}
                                    className="flex-1 flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                >
                                    {loading ? 'Verifying...' : 'Verify OTP'}
                                </button>
                            </div>
                        </form>
                    )}

                </div>
            </div>
        </div>
    );
};

export default LoginPage;
