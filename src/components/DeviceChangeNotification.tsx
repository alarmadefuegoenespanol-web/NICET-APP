import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { AlertCircle, X } from 'lucide-react';

export function DeviceChangeNotification() {
  const { deviceChangeMessage, clearDeviceChangeMessage } = useAuth();

  useEffect(() => {
    if (deviceChangeMessage) {
      const timer = setTimeout(() => {
        clearDeviceChangeMessage();
      }, 8000);

      return () => clearTimeout(timer);
    }
  }, [deviceChangeMessage, clearDeviceChangeMessage]);

  if (!deviceChangeMessage) return null;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-md animate-slide-in">
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg shadow-lg">
        <div className="flex items-start">
          <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5 mr-3 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-yellow-800 mb-1">
              Device Change Detected
            </h3>
            <p className="text-sm text-yellow-700">{deviceChangeMessage}</p>
          </div>
          <button
            onClick={clearDeviceChangeMessage}
            className="ml-3 text-yellow-400 hover:text-yellow-600 flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
