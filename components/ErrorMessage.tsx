
import React from 'react';

interface ErrorMessageProps {
  message: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
  return (
    <div className="mt-8 p-4 bg-red-900/50 border border-red-500 text-red-300 rounded-lg text-center">
      <p className="font-semibold">حدث خطأ</p>
      <p>{message}</p>
    </div>
  );
};

export default ErrorMessage;
