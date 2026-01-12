/**
 * Subscription Utility Functions
 * Handles subscription status, expiry checks, and related calculations
 */

/**
 * Check if subscription is active
 * @param {string} expireAt - Expiry date in ISO format (YYYY-MM-DD HH:mm:ss)
 * @returns {boolean} - True if subscription is active
 */
export const isSubscriptionActive = (expireAt) => {
    if (!expireAt) return false;
    const expiryDate = new Date(expireAt);
    const now = new Date();
    return now < expiryDate;
};

/**
 * Calculate days until subscription expires
 * @param {string} expireAt - Expiry date in ISO format
 * @returns {number|null} - Days remaining or null if expired
 */
export const daysUntilExpiry = (expireAt) => {
    if (!expireAt) return null;
    
    const expiryDate = new Date(expireAt);
    const now = new Date();
    
    if (now > expiryDate) return 0;
    
    const diffTime = expiryDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

/**
 * Get subscription status color
 * @param {string} status - Account status ('active', 'expired', 'expiring-soon', 'suspended', 'inactive')
 * @returns {string} - Tailwind color class
 */
export const getStatusColor = (status) => {
    const colors = {
        active: 'bg-green-100 text-green-800 border-green-300',
        'expiring-soon': 'bg-yellow-100 text-yellow-800 border-yellow-300',
        expired: 'bg-red-100 text-red-800 border-red-300',
        suspended: 'bg-red-100 text-red-800 border-red-300',
        inactive: 'bg-gray-100 text-gray-800 border-gray-300',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-300';
};

/**
 * Get subscription status label
 * @param {string} expireAt - Expiry date
 * @param {string} accountStatus - Account status from DB ('active', 'inactive', 'suspended')
 * @returns {object} - { status: string, label: string, isExpired: boolean }
 */
export const getSubscriptionStatus = (expireAt, accountStatus = 'active') => {
    // Handle account status first
    if (accountStatus === 'suspended') {
        return {
            status: 'suspended',
            label: 'Account Suspended',
            isExpired: true,
        };
    }

    if (accountStatus === 'inactive') {
        return {
            status: 'inactive',
            label: 'Account Inactive',
            isExpired: true,
        };
    }

    // Account is 'active', now check subscription status
    const days = daysUntilExpiry(expireAt);
    
    if (days === null) {
        return {
            status: 'no-subscription',
            label: 'No Active Subscription',
            isExpired: true,
        };
    }

    if (days <= 0) {
        return {
            status: 'expired',
            label: 'Subscription Expired',
            isExpired: true,
        };
    }

    if (days <= 7) {
        return {
            status: 'expiring-soon',
            label: `Expires in ${days} day${days > 1 ? 's' : ''}`,
            isExpired: false,
        };
    }

    return {
        status: 'active',
        label: `Active - ${days} days remaining`,
        isExpired: false,
    };
};

/**
 * Format date to readable format
 * @param {string} date - Date in ISO format
 * @returns {string} - Formatted date
 */
export const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

/**
 * Check if user has permission based on subscription
 * @param {string} role - User role
 * @param {boolean} isSubscriptionActive - Whether subscription is active
 * @param {string} requiredRole - Required role for the feature
 * @returns {boolean} - True if user has access
 */
export const hasFeatureAccess = (role, isSubscriptionActive, requiredRole = null) => {
    // Free tier access (always available)
    const freeTierRoles = ['recipient', 'professor'];
    
    if (freeTierRoles.includes(role)) {
        return true;
    }

    // Premium features (requires active subscription)
    if (requiredRole && role === requiredRole) {
        return isSubscriptionActive;
    }

    return isSubscriptionActive;
};

/**
 * Get user dashboard route based on role
 * @param {string} role - User role
 * @returns {string} - Dashboard route
 */
export const getDashboardRoute = (role) => {
    const routes = {
        admin: '/dashboard/admin',
        professor: '/dashboard/professor',
        recipient: '/dashboard/recipient',
        company_owner: '/dashboard/company',
    };
    return routes[role] || '/dashboard/recipient';
};
