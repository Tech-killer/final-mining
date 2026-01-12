import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../../shared/DashboardLayout';
import CompanyOverview from './Overview';
import CreateTRF from './CreateTRF';
import MyTemplates from './MyTemplates';

const CompanyDashboard = () => {
    return (
        <Routes>
            <Route element={<DashboardLayout role="company" companyName="Acme Corp" />}>
                <Route index element={<CompanyOverview />} />
                <Route path="create-trf-template" element={<CreateTRF />} />
                <Route path="templates" element={<MyTemplates />} />
                <Route path="submissions" element={<div className="text-xl font-bold p-6">View Submissions (Coming Soon)</div>} />
                <Route path="reports" element={<div className="text-xl font-bold p-6">Reports (Coming Soon)</div>} />
                <Route path="profile" element={<div className="text-xl font-bold p-6">Company Profile (Coming Soon)</div>} />
            </Route>
        </Routes>
    );
};

export default CompanyDashboard;
