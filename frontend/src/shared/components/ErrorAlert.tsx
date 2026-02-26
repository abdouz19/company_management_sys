import React from 'react';

interface ErrorAlertProps {
  message: string;
  requestId?: string;
}

export function ErrorAlert({ message, requestId }: ErrorAlertProps) {
  return (
    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
      <span className="block font-semibold">{message}</span>
      {requestId && (
        <span className="block text-xs text-gray-500 mt-1">Request ID: {requestId}</span>
      )}
    </div>
  );
}
