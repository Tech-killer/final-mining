import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Shield, Activity, Globe } from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-slate-50 overflow-x-hidden text-slate-900">
            {/* Navbar */}
            <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="font-bold text-2xl text-blue-600 tracking-tight">TRF Platform</div>
                        <div className="hidden md:flex space-x-8">
                            <a href="#features" className="text-slate-600 hover:text-blue-600 transition">Features</a>
                            <a href="#pricing" className="text-slate-600 hover:text-blue-600 transition">Pricing</a>
                            <a href="#network" className="text-slate-600 hover:text-blue-600 transition">Network</a>
                        </div>
                        <div className="flex space-x-4">
                            <Link to="/login" className="px-4 py-2 text-slate-600 hover:text-blue-600 font-medium transition">Login</Link>
                            <Link to="/signup" className="px-5 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition shadow-lg shadow-blue-600/20">
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-4xl mx-auto">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-900 mb-6"
                        >
                            The Modern Standard for <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                                Testing & Research
                            </span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto"
                        >
                            Streamline your Test Requisition Forms (TRF), connect with top laboratories, and manage reports in one unified, cloud-based platform.
                        </motion.p>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                            className="flex flex-col sm:flex-row justify-center gap-4"
                        >
                            <Link to="/signup" className="px-8 py-4 bg-blue-600 text-white rounded-full font-bold text-lg hover:bg-blue-700 transition shadow-xl shadow-blue-600/30 flex items-center justify-center">
                                Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
                            </Link>
                            <a href="#demo" className="px-8 py-4 bg-white text-slate-700 border border-slate-300 rounded-full font-bold text-lg hover:bg-slate-50 transition flex items-center justify-center">
                                View Demo
                            </a>
                        </motion.div>
                    </div>
                </div>

                {/* Abstract Background Element */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-100 rounded-full blur-3xl opacity-50 -z-10 animate-pulse"></div>
            </section>

            {/* Features Grid */}
            <section id="features" className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-slate-900">Why choose our platform?</h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { icon: Shield, title: "Secure & Compliant", desc: "Enterprise-grade security for your sensitive research data." },
                            { icon: Activity, title: "Real-time Tracking", desc: "Monitor sample status from submission to final report." },
                            { icon: Globe, title: "Global Network", desc: "Access a wide network of accredited labs and professors." }
                        ].map((feature, idx) => (
                            <div key={idx} className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-xl transition duration-300">
                                <feature.icon className="w-12 h-12 text-blue-600 mb-6" />
                                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                <p className="text-slate-600">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-slate-900">
                <div className="max-w-4xl mx-auto text-center px-4">
                    <h2 className="text-3xl font-bold text-white mb-6">Ready to transform your testing process?</h2>
                    <Link to="/signup" className="inline-block px-8 py-4 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-700 transition">
                        Start Your Free Trial Today
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default LandingPage;
