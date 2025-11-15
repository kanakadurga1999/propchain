/**
 * Wallet utility functions for MetaMask integration
 */

// Extend Window interface to include ethereum
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
      selectedAddress?: string;
    };
  }
}

export interface WalletConnectionResult {
  success: boolean;
  address?: string;
  error?: string;
}

/**
 * Check if MetaMask is installed
 */
export const isMetaMaskInstalled = (): boolean => {
  return typeof window !== 'undefined' && 
         typeof window.ethereum !== 'undefined' && 
         window.ethereum.isMetaMask === true;
};

/**
 * Connect to MetaMask wallet
 */
export const connectMetaMask = async (): Promise<WalletConnectionResult> => {
  try {
    // Check if MetaMask is installed
    if (!isMetaMaskInstalled()) {
      return {
        success: false,
        error: 'MetaMask is not installed. Please install MetaMask to continue.',
      };
    }

    // Request account access
    const accounts = await window.ethereum!.request({
      method: 'eth_requestAccounts',
    }) as string[];

    if (accounts && accounts.length > 0) {
      return {
        success: true,
        address: accounts[0],
      };
    }

    return {
      success: false,
      error: 'No accounts found. Please unlock your MetaMask wallet.',
    };
  } catch (error) {
    // Handle user rejection
    if ((error as { code?: number }).code === 4001) {
      return {
        success: false,
        error: 'Connection rejected. Please approve the connection request.',
      };
    }

    // Handle other errors
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to connect to MetaMask.',
    };
  }
};

/**
 * Get the currently connected account
 */
export const getCurrentAccount = async (): Promise<string | null> => {
  try {
    if (!isMetaMaskInstalled()) {
      return null;
    }

    const accounts = await window.ethereum!.request({
      method: 'eth_accounts',
    }) as string[];

    return accounts && accounts.length > 0 ? accounts[0] : null;
  } catch (error) {
    console.error('Error getting current account:', error);
    return null;
  }
};

/**
 * Format address for display (e.g., 0xabc...123)
 */
export const formatAddress = (address: string): string => {
  if (!address || address.length < 10) {
    return address;
  }
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

/**
 * Listen for account changes
 */
export const onAccountsChanged = (callback: (accounts: string[]) => void): (() => void) => {
  if (!isMetaMaskInstalled()) {
    return () => {}; // Return no-op function
  }

  const handler = (accounts: unknown) => {
    callback(accounts as string[]);
  };

  window.ethereum!.on('accountsChanged', handler);

  // Return cleanup function
  return () => {
    if (window.ethereum) {
      window.ethereum.removeListener('accountsChanged', handler);
    }
  };
};

/**
 * Listen for chain changes
 */
export const onChainChanged = (callback: (chainId: string) => void): (() => void) => {
  if (!isMetaMaskInstalled()) {
    return () => {}; // Return no-op function
  }

  const handler = (chainId: unknown) => {
    callback(chainId as string);
  };

  window.ethereum!.on('chainChanged', handler);

  // Return cleanup function
  return () => {
    if (window.ethereum) {
      window.ethereum.removeListener('chainChanged', handler);
    }
  };
};

