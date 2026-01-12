import React from 'react';
import { CheckCircle, AlertCircle, Clock, XCircle } from 'lucide-react';

export default function SubscriptionStatus({ status = 'active', expiryDate }) {
  const getStatusConfig = () => {
    switch (status) {
      case 'active':
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          text: 'Active',
          message: 'Your subscription is active'
        };
      case 'expiring':
        return {
          icon: AlertCircle,
          color: 'text-amber-600',
          bgColor: 'bg-amber-50',
          borderColor: 'border-amber-200',
          text: 'Expiring Soon',
          message: 'Your subscription is expiring soon'
        };
      case 'expired':
        return {
          icon: Clock,
          color: 'text-orange-600',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          text: 'Expired',
          message: 'Your subscription has expired'
        };
      case 'suspended':
        return {
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          text: 'Suspended',
          message: 'Your subscription has been suspended'
        };
      default:
        return {
          icon: AlertCircle,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          text: 'Unknown',
          message: 'Unknown subscription status'
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div className={`p-4 rounded-lg border ${config.bgColor} ${config.borderColor}`}>
      <div className="flex items-center gap-3">
        <Icon className={`${config.color}`} size={24} />
        <div>
          <p className={`font-semibold ${config.color}`}>{config.text}</p>
          <p className="text-sm text-gray-600">
            {config.message}
            {expiryDate && ` on ${new Date(expiryDate).toLocaleDateString()}`}
          </p>
        </div>
      </div>
    </div>
  );
}
