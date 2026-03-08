import React from 'react';
import { CheckCircle, Clock, XCircle, Ban } from 'lucide-react';

const BookingStatus = ({ status, size = 'md', showIcon = true, showText = true }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'Pending':
        return {
          icon: Clock,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
          borderColor: 'border-yellow-200',
          text: 'Pending Approval'
        };
      case 'Approved':
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          borderColor: 'border-green-200',
          text: 'Approved'
        };
      case 'Rejected':
        return {
          icon: XCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          borderColor: 'border-red-200',
          text: 'Rejected'
        };
      case 'Cancelled':
        return {
          icon: Ban,
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          borderColor: 'border-gray-200',
          text: 'Cancelled'
        };
      default:
        return {
          icon: Clock,
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          borderColor: 'border-gray-200',
          text: status || 'Unknown'
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  const sizeClasses = {
    sm: {
      container: 'px-2 py-1 text-xs',
      icon: 'h-3 w-3',
      gap: 'gap-1'
    },
    md: {
      container: 'px-3 py-1.5 text-sm',
      icon: 'h-4 w-4',
      gap: 'gap-2'
    },
    lg: {
      container: 'px-4 py-2 text-base',
      icon: 'h-5 w-5',
      gap: 'gap-2'
    }
  };

  const currentSize = sizeClasses[size] || sizeClasses.md;

  return (
    <span className={`
      inline-flex items-center font-medium rounded-full border
      ${currentSize.container}
      ${currentSize.gap}
      ${config.color}
      ${config.bgColor}
      ${config.borderColor}
    `}>
      {showIcon && <Icon className={currentSize.icon} />}
      {showText && config.text}
    </span>
  );
};

export default BookingStatus;
