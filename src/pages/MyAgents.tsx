import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Agent } from '../types';
import VideoBackground from '../components/VideoBackground';
import { ChevronRight, Wallet } from 'lucide-react';

interface MyAgentsProps {
  walletAddress?: string;
}

export default function MyAgents({ walletAddress }: MyAgentsProps) {
  const navigate = useNavigate();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (walletAddress) {
      loadMyAgents();
    } else {
      setLoading(false);
    }
  }, [walletAddress]);

  async function loadMyAgents() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('agents')
        .select('*')
        .eq('wallet_address', walletAddress)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setAgents(data || []);
    } catch (error) {
      console.error('Error loading agents:', error);
      setAgents([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <VideoBackground />
      <div className="relative min-h-screen pt-32 px-8 animate-fadeIn">
        <h1 className="text-7xl font-light tracking-wider mb-16">MY AGENTS</h1>

        {!walletAddress ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Wallet className="text-gray-700 mb-6" size={64} />
            <p className="text-sm text-gray-500 tracking-wider font-mono mb-4">
              CONNECT WALLET TO VIEW YOUR AGENTS
            </p>
            <p className="text-xs text-gray-600 max-w-md text-center">
              Connect your wallet to see all agents you've created on the marketplace
            </p>
          </div>
        ) : loading ? (
          <div className="text-center py-12 text-gray-500">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-500 mb-4"></div>
            <p>Loading your agents...</p>
          </div>
        ) : agents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="text-center max-w-md">
              <p className="text-gray-400 mb-6">You haven't created any agents yet</p>
              <button
                onClick={() => navigate('/dashboard/marketplace')}
                className="bg-white text-black px-6 py-3 text-xs tracking-wider hover:bg-gray-200 transition-colors duration-200"
              >
                EXPLORE MARKETPLACE
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <p className="text-sm text-gray-500 tracking-wider">
                {agents.length} {agents.length === 1 ? 'AGENT' : 'AGENTS'} FOUND
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 max-w-5xl">
              {agents.map((agent, index) => (
                <div
                  key={agent.id}
                  onClick={() => navigate(`/agents/${agent.id}`)}
                  className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6 hover:bg-black/60 hover:border-gray-600 transition-all duration-300 cursor-pointer group"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-light tracking-wider mb-2 group-hover:text-white transition-colors">
                        {agent.name.toUpperCase()}
                      </h3>
                      <p className="text-sm text-gray-500 font-mono">{agent.description}</p>
                    </div>
                    <ChevronRight className="text-gray-700 group-hover:text-white transition-colors" size={20} />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-800">
                    <div>
                      <div className="text-xs text-gray-600 tracking-wider mb-1">EXECUTIONS</div>
                      <div className="text-lg font-light">{agent.executions}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 tracking-wider mb-1">REVENUE</div>
                      <div className="text-lg font-light">${Number(agent.revenue).toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div>
                      <div className="text-xs text-gray-600 tracking-wider mb-1">PRICE</div>
                      <div className="text-lg font-light">${Number(agent.price).toFixed(2)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 tracking-wider mb-1">STATUS</div>
                      <div className="text-sm font-light">
                        {agent.is_active ? (
                          <span className="text-green-500">ACTIVE</span>
                        ) : (
                          <span className="text-gray-500">INACTIVE</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-800">
                    <span className="text-xs tracking-wider text-gray-600">
                      {agent.category.toUpperCase()}
                    </span>
                    <ChevronRight className="inline ml-2 text-gray-800" size={14} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
