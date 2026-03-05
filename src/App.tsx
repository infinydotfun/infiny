import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navigation from './components/Navigation';
import CreateAgentModal from './components/CreateAgentModal';
import LoadingScreen from './components/LoadingScreen';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import APIMarketplace from './pages/APIMarketplace';
import MyAgents from './pages/MyAgents';
import MyAPIs from './pages/MyAPIs';
import AgentDetail from './pages/AgentDetail';
import APIDetail from './pages/APIDetail';
import ContractAdmin from './pages/ContractAdmin';

function AppContent() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string>();
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  const handleWalletConnect = (address: string) => {
    setWalletAddress(address);
  };

  const handleWalletDisconnect = () => {
    setWalletAddress(undefined);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {!isLandingPage && (
        <Navigation
          onCreateAgent={() => setIsModalOpen(true)}
          walletAddress={walletAddress}
          onWalletConnect={handleWalletConnect}
          onWalletDisconnect={handleWalletDisconnect}
        />
      )}
      <CreateAgentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        walletAddress={walletAddress}
      />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/marketplace" element={<Marketplace />} />
        <Route path="/dashboard/api-marketplace" element={<APIMarketplace />} />
        <Route path="/dashboard/agents" element={<MyAgents walletAddress={walletAddress} />} />
        <Route path="/dashboard/apis" element={<MyAPIs walletAddress={walletAddress} />} />
        <Route path="/agents/:agentId" element={<AgentDetail />} />
        <Route path="/apis/:apiId" element={<APIDetail />} />
        <Route path="/admin/contracts" element={<ContractAdmin />} />
      </Routes>
    </div>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadedBefore, setHasLoadedBefore] = useState(false);

  useEffect(() => {
    const loaded = sessionStorage.getItem('hasLoaded');
    if (loaded === 'true') {
      setIsLoading(false);
      setHasLoadedBefore(true);
    }
  }, []);

  const handleLoadComplete = () => {
    setIsLoading(false);
    sessionStorage.setItem('hasLoaded', 'true');
  };

  return (
    <Router>
      {isLoading && !hasLoadedBefore && <LoadingScreen onLoadComplete={handleLoadComplete} />}
      <AppContent />
    </Router>
  );
}

export default App;
