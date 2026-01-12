import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Loader, X, Edit2, Trash2 } from 'lucide-react';

export default function CreateCompany() {
  const [formData, setFormData] = useState({
    company_name: '',
    owner_name: '',
    owner_email: '',
    expire_at: ''
  });

  // Validation functions
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const sanitizeInput = (input) => {
    return typeof input === 'string' ? input.trim() : input;
  };

  const [editingId, setEditingId] = useState(null);
  const [plans, setPlans] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [loadingCompanies, setLoadingCompanies] = useState(true);

  const API_URL = 'https://difi-lims.com/Harsh/backend/owner.php';

  // Fetch plans and companies on mount
  useEffect(() => {
    fetchPlans();
    fetchCompanies();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoadingPlans(true);
      const response = await fetch(`${API_URL}?action=plans`);
      if (!response.ok) throw new Error('Failed to fetch plans');
      
      const data = await response.json();
      if (data.status === 'success') {
        setPlans(data.plans);
      }
    } catch (err) {
      console.error('Error fetching plans:', err);
    } finally {
      setLoadingPlans(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      setLoadingCompanies(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch companies');
      
      const data = await response.json();
      if (data.status === 'success') {
        // Sort by expiry date (earliest first)
        const sorted = data.companies.sort((a, b) => {
          const dateA = new Date(a.expire_at || '2099-12-31');
          const dateB = new Date(b.expire_at || '2099-12-31');
          return dateA - dateB;
        });
        setCompanies(sorted);
      }
    } catch (err) {
      console.error('Error fetching companies:', err);
    } finally {
      setLoadingCompanies(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const openEditModal = (company) => {
    setEditingId(company.id);
    // Convert date to YYYY-MM-DDTHH:MM format for datetime input
    const expireDate = company.expire_at 
      ? company.expire_at.replace(' ', 'T').slice(0, 16)
      : '';
    setFormData({
      company_name: company.Name,
      owner_name: company.Name,
      owner_email: company.email,
      expire_at: expireDate
    });
    setShowModal(true);
    setError('');
    setSuccess('');
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData({
      company_name: '',
      owner_name: '',
      owner_email: '',
      expire_at: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validate inputs
    if (!formData.company_name.trim()) {
      setError('Company name is required');
      setLoading(false);
      return;
    }

    if (!formData.owner_name.trim()) {
      setError('Owner name is required');
      setLoading(false);
      return;
    }

    if (!formData.owner_email.trim()) {
      setError('Owner email is required');
      setLoading(false);
      return;
    }

    if (!isValidEmail(formData.owner_email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    if (!editingId && !formData.expire_at) {
      setError('Expiration date is required');
      setLoading(false);
      return;
    }

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const admin_id = user.id;

    if (!admin_id && !editingId) {
      setError('Admin ID not found. Please login again.');
      setLoading(false);
      return;
    }

    try {
      const url = editingId ? API_URL : API_URL;
      const method = editingId ? 'PUT' : 'POST';
      
      // Convert datetime-local format to MySQL datetime format
      const formatDateTime = (datetimeLocal) => {
        if (!datetimeLocal) return null;
        // datetimeLocal format: 2026-01-10T17:47
        return datetimeLocal.replace('T', ' ') + ':00';
      };
      
      const body = editingId 
        ? {
            id: editingId,
            owner_name: sanitizeInput(formData.owner_name),
            owner_email: sanitizeInput(formData.owner_email),
            expire_at: formatDateTime(formData.expire_at)
          }
        : {
            company_name: sanitizeInput(formData.company_name),
            owner_name: sanitizeInput(formData.owner_name),
            owner_email: sanitizeInput(formData.owner_email),
            expire_at: formatDateTime(formData.expire_at),
            admin_id
          };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (data.status === 'success') {
        setSuccess(editingId 
          ? `Company updated successfully!` 
          : `Company "${formData.owner_name}" created successfully!`);
        
        closeModal();
        
        setTimeout(() => {
          fetchCompanies();
        }, 1500);
      } else {
        setError(data.message || 'Failed to save company');
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}?id=${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.status === 'success') {
        setSuccess(`Company "${name}" deleted successfully!`);
        setTimeout(() => {
          fetchCompanies();
        }, 1500);
      } else {
        setError(data.message || 'Failed to delete company');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while deleting');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate days remaining and return highlight class
  const getExpiryHighlight = (expireAt) => {
    if (!expireAt) return { class: 'bg-white', daysLeft: null };
    
    const expireDate = new Date(expireAt);
    const today = new Date();
    const daysLeft = Math.ceil((expireDate - today) / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) {
      return { class: 'bg-red-50 border-l-4 border-l-red-500', daysLeft: 'Expired' };
    } else if (daysLeft <= 7) {
      return { class: 'bg-orange-50 border-l-4 border-l-orange-500', daysLeft: `${daysLeft} days` };
    } else if (daysLeft <= 30) {
      return { class: 'bg-yellow-50 border-l-4 border-l-yellow-500', daysLeft: `${daysLeft} days` };
    }
    return { class: 'bg-green-50 border-l-4 border-l-green-500', daysLeft: `${daysLeft} days` };
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Company Owner Management</h1>
            <p className="text-gray-600">Create, manage, and monitor company owners and their subscriptions</p>
          </div>
          <button
            onClick={() => {
              setEditingId(null);
              setFormData({
                company_name: '',
                owner_name: '',
                owner_email: '',
                expire_at: ''
              });
              setShowModal(true);
              setError('');
              setSuccess('');
            }}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            + Create Company Owner
          </button>
        </div>
      </div>

      {/* Companies List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b">
          <h2 className="text-lg font-semibold text-gray-900">All Companies ({companies.length})</h2>
        </div>

        {loadingCompanies ? (
          <div className="flex items-center justify-center py-8">
            <Loader className="animate-spin text-blue-600" size={32} />
          </div>
        ) : companies.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <p>No companies created yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">HID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Expiry Info</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((company) => {
                  const { class: highlightClass, daysLeft } = getExpiryHighlight(company.expire_at);
                  return (
                    <tr key={company.id} className={`border-b hover:opacity-75 transition ${highlightClass}`}>
                      <td className="px-6 py-4 text-sm font-mono text-gray-700">{company.HID}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-medium">{company.Name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{company.email}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          company.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {company.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm text-gray-900">
                            {company.expire_at ? new Date(company.expire_at).toLocaleDateString() : 'N/A'}
                          </p>
                          {daysLeft && (
                            <p className={`text-xs font-semibold mt-1 ${
                              daysLeft === 'Expired' 
                                ? 'text-red-600' 
                                : daysLeft.includes('0 days') || daysLeft.includes('1 days') || daysLeft.includes('2 days') || daysLeft.includes('3 days') || daysLeft.includes('4 days') || daysLeft.includes('5 days') || daysLeft.includes('6 days') || daysLeft.includes('7 days')
                                ? 'text-orange-600'
                                : 'text-yellow-600'
                            }`}>
                              {daysLeft} remaining
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(company)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(company.id, company.Name)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-xl font-bold text-gray-900">
                {editingId ? 'Edit Company' : 'Create Company Owner'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-4">
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                  <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                  <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-green-700">{success}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {!editingId && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      name="company_name"
                      value={formData.company_name}
                      onChange={handleInputChange}
                      maxLength={100}
                      placeholder="Enter company name"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                )}

                {/* Owner Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Owner Name
                  </label>
                  <input
                    type="text"
                    name="owner_name"
                    value={formData.owner_name}
                    onChange={handleInputChange}                    maxLength={100}                    placeholder="Enter owner name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {!editingId && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Owner Email
                    </label>
                    <input
                      type="email"
                      name="owner_email"
                      value={formData.owner_email}
                      onChange={handleInputChange}
                      maxLength={100}
                      placeholder="Enter email address"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                )}

                {/* Subscription Expiry Date & Time */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subscription Valid Until (Date & Time)
                  </label>
                  <input
                    type="datetime-local"
                    name="expire_at"
                    value={formData.expire_at}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Set the date and time when the subscription will expire</p>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading && <Loader size={18} className="animate-spin" />}
                    {loading ? 'Saving...' : (editingId ? 'Update' : 'Create')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
