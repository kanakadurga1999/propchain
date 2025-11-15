import React, { useState } from 'react';
import { X, Wallet, ExternalLink } from 'lucide-react';
import { connectMetaMask, isMetaMaskInstalled, formatAddress } from '../../utils/wallet';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (address: string) => void;
  connectedAddress?: string;
}

export const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  onClose,
  onConnect,
  connectedAddress,
}) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConnectMetaMask = async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const result = await connectMetaMask();
      
      if (result.success && result.address) {
        onConnect(result.address);
        // Close modal after successful connection
        setTimeout(() => {
          onClose();
          setIsConnecting(false);
        }, 500);
      } else {
        setError(result.error || 'Failed to connect');
        setIsConnecting(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setIsConnecting(false);
    }
  };

  const handleClose = () => {
    if (!isConnecting) {
      setError(null);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Connect Wallet</h2>
          <button
            onClick={handleClose}
            disabled={isConnecting}
            className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {connectedAddress ? (
            // Connected State
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <span className="text-emerald-700 font-medium">Wallet Connected</span>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Connected Address</p>
                <p className="text-base font-mono font-semibold text-gray-900 break-all">
                  {connectedAddress}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  {formatAddress(connectedAddress)}
                </p>
              </div>
            </div>
          ) : (
            // Wallet Selection
            <div className="space-y-4">
              <p className="text-gray-600 mb-4">
                Select a wallet to connect to PropChain
              </p>

              {/* MetaMask Option */}
              <button
                onClick={handleConnectMetaMask}
                disabled={isConnecting || !isMetaMaskInstalled()}
                className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all duration-200 ${
                  isMetaMaskInstalled()
                    ? 'border-blue-200 hover:border-blue-400 hover:bg-blue-50 cursor-pointer'
                    : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                } ${isConnecting ? 'opacity-50 cursor-wait' : ''}`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center">
                    <Wallet className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">MetaMask</p>
                    <p className="text-sm text-gray-500">
                      {isMetaMaskInstalled() ? 'Connect using MetaMask' : 'Not installed'}
                    </p>
                  </div>
                </div>
                {isConnecting ? (
                  <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <ExternalLink className="w-5 h-5 text-gray-400" />
                )}
              </button>

              {/* Error Message */}
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {/* MetaMask Not Installed Message */}
              {!isMetaMaskInstalled() && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800 mb-2">
                    MetaMask is not installed. Please install MetaMask to continue.
                  </p>
                  <a
                    href="https://metamask.io/download/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-amber-700 hover:text-amber-900 font-medium underline flex items-center space-x-1"
                  >
                    <span>Install MetaMask</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

