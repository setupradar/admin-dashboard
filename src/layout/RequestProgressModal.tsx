import React from "react";

interface RequestReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (message: string) => void;
  reportId: string;
  recipientName: string;
}

const RequestReportModal: React.FC<RequestReportModalProps> = ({
  isOpen,
  onClose,
  onSend,
  reportId,
  recipientName,
}) => {
  const [message, setMessage] = React.useState("");

  if (!isOpen) return null;

  const handleSend = () => {
    onSend(message);
    setMessage("");
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-lg p-6 md:p-8">
        <h2 className="text-lg font-semibold mb-2">
          Request progress report for {reportId}
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          A notification will be sent to {recipientName}
        </p>

        <div className="mb-8">
          <label className="text-sm font-medium text-gray-700 block mb-2">
            Additional information
          </label>
          <textarea
            className="w-full bg-[#F1F1F1] border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-600 text-sm resize-none"
            rows={4}
            placeholder="Add a specific message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            className="px-6 py-2 bg-green-800 text-white rounded-lg hover:bg-green-900 transition-colors"
          >
            Send request
          </button>
        </div>
      </div>
    </div>
  );
};

export default RequestReportModal;
