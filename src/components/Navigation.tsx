import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Github } from 'lucide-react';
import WalletConnect from './WalletConnect';

interface NavigationProps {
  onCreateAgent: () => void;
  walletAddress?: string;
  onWalletConnect: (address: string) => void;
  onWalletDisconnect: () => void;
}

export default function Navigation({
  onCreateAgent,
  walletAddress,
  onWalletConnect,
  onWalletDisconnect,
}: NavigationProps) {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');

  const navLinks = [
    { path: '/dashboard', label: 'DASHBOARD' },
    { path: '/dashboard/marketplace', label: 'AGENTS' },
    { path: '/dashboard/api-marketplace', label: 'APIS' },
    { path: '/dashboard/agents', label: 'MY AGENTS' },
    { path: '/dashboard/apis', label: 'MY APIS' },
  ];

  const handleConnect = (address: string, walletType: string) => {
    onWalletConnect(address);
  };

  const handleDisconnect = () => {
    onWalletDisconnect();
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-sm border-b border-gray-800">
      <div className="max-w-full px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-12">
            <Link
              to="/"
              className="flex items-center hover:opacity-80 transition-opacity duration-200"
            >
              <img
                src="/INFINY.png"
                alt="Infiny"
                className="h-8 w-auto"
              />
            </Link>
            {isDashboard && (
              <div className="flex space-x-8">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`text-xs font-medium tracking-wider transition-all duration-200 relative group ${
                      location.pathname === link.path
                        ? 'text-white'
                        : 'text-gray-500 hover:text-white'
                    }`}
                  >
                    {link.label}
                    {location.pathname === link.path && (
                      <span className="absolute -bottom-[21px] left-0 right-0 h-[2px] bg-white" />
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {isDashboard && (
              <div className="text-[10px] text-gray-600 tracking-wider">
                {walletAddress ? (
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    CONNECTED
                  </span>
                ) : (
                  'NOT CONNECTED'
                )}
              </div>
            )}
            <a
              href="https://x.com/laborydotfun"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-400 hover:text-white transition-colors duration-200"
            >
              X
            </a>
            <a
              href="https://github.com/laborydotfun/Labory"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors duration-200"
              title="View on GitHub"
            >
              <Github className="w-4 h-4" />
            </a>
            {isDashboard && (
              <>
                <button
                  onClick={onCreateAgent}
                  className="text-xs font-medium tracking-wider text-white hover:text-gray-300 transition-all duration-200 border border-gray-700 hover:border-gray-500 px-4 py-2"
                >
                  CREATE AGENT
                </button>
                <WalletConnect
                  onConnect={handleConnect}
                  onDisconnect={handleDisconnect}
                  isConnected={!!walletAddress}
                  currentAddress={walletAddress}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
