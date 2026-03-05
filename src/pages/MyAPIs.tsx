import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { API } from '../types';
import VideoBackground from '../components/VideoBackground';
import { Plus, Activity, DollarSign, TrendingUp, Eye, Wallet } from 'lucide-react';

interface MyAPIsProps {
  walletAddress?: string;
}

export default function MyAPIs({ walletAddress }: MyAPIsProps) {
  const navigate = useNavigate();
  const [apis, setApis] = useState<API[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalAPIs: 0,
    totalCalls: 0,
    totalRevenue: 0,
    avgUptime: 0,
  });

  useEffect(() => {
    if (walletAddress) {
      loadMyAPIs();
    } else {
      setLoading(false);
    }
  }, [walletAddress]);

  async function loadMyAPIs() {
    if (!walletAddress) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('apis')
        .select('*')
        .eq('wallet_address', walletAddress)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        setApis(data);

        const totalCalls = data.reduce((sum, api) => sum + (api.total_calls || 0), 0);
        const totalRevenue = data.reduce((sum, api) => sum + (api.total_revenue || 0), 0);
        const avgUptime = data.length > 0
          ? data.reduce((sum, api) => sum + (api.uptime_percentage || 0), 0) / data.length
          : 0;

        setStats({
          totalAPIs: data.length,
          totalCalls,
          totalRevenue,
          avgUptime,
        });
      }
    } catch (err) {
      console.error('Failed to load APIs:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateAPI = () => {
    alert('Create API Modal - Coming Soon\n\nThis feature will allow you to:\n- Register your API\n- Set pricing models\n- Define endpoints\n- Configure rate limits\n- Generate documentation');
  };

  if (!walletAddress) {
    return (
      <>
        <VideoBackground />
        <div className="relative min-h-screen pt-32 px-8 animate-fadeIn">
          <h1 className="text-7xl font-light tracking-wider mb-16">MY APIS</h1>
          <div className="flex flex-col items-center justify-center py-32">
            <Wallet className="text-gray-700 mb-6" size={64} />
            <p className="text-sm text-gray-500 tracking-wider font-mono mb-4">
              CONNECT WALLET TO VIEW YOUR APIS
            </p>
            <p className="text-xs text-gray-600 max-w-md text-center">
              Connect your wallet to see all APIs you've listed on the marketplace
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <VideoBackground />
      <div className="relative min-h-screen pt-32 px-8 animate-fadeIn">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-7xl font-light tracking-wider">MY APIS</h1>
          <button
            onClick={handleCreateAPI}
            className="flex items-center gap-2 text-xs font-medium tracking-wider text-white hover:text-gray-300 transition-all duration-200 border border-gray-700 hover:border-gray-500 px-6 py-3"
          >
            <Plus size={16} />
            CREATE API LISTING
          </button>
        </div>

        {apis.length > 0 && (
          <div className="grid grid-cols-4 gap-6 mb-12">
            <div className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 tracking-wider">
                <Activity size={14} />
                <span>TOTAL APIS</span>
              </div>
              <div className="text-4xl font-light">{stats.totalAPIs}</div>
            </div>
            <div className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 tracking-wider">
                <TrendingUp size={14} />
                <span>TOTAL CALLS</span>
              </div>
              <div className="text-4xl font-light">{stats.totalCalls.toLocaleString()}</div>
            </div>
            <div className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 tracking-wider">
                <DollarSign size={14} />
                <span>TOTAL REVENUE</span>
              </div>
              <div className="text-4xl font-light">${stats.totalRevenue.toFixed(2)}</div>
            </div>
            <div className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 tracking-wider">
                <Activity size={14} />
                <span>AVG UPTIME</span>
              </div>
              <div className="text-4xl font-light">{stats.avgUptime.toFixed(1)}%</div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-gray-500">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-500 mb-4"></div>
            <p>Loading your APIs...</p>
          </div>
        ) : apis.length > 0 ? (
          <div className="space-y-4">
            {apis.map((api, index) => (
              <div
                key={api.id}
                className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6 hover:bg-black/60 hover:border-gray-600 transition-all duration-300 cursor-pointer"
                style={{ animationDelay: `${index * 100}ms` }}
                onClick={() => navigate(`/apis/${api.id}`)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-light tracking-wider">{api.name.toUpperCase()}</h3>
                      <span className={`text-xs px-2 py-1 rounded ${
                        api.is_active
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-gray-500/20 text-gray-400'
                      }`}>
                        {api.is_active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                      {api.is_verified && (
                        <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">
                          VERIFIED
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mb-4">{api.description}</p>

                    <div className="grid grid-cols-5 gap-6">
                      <div>
                        <div className="text-xs text-gray-600 tracking-wider mb-1">CALLS</div>
                        <div className="text-xl font-light">{api.total_calls?.toLocaleString() || 0}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600 tracking-wider mb-1">REVENUE</div>
                        <div className="text-xl font-light">${api.total_revenue?.toFixed(2) || '0.00'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600 tracking-wider mb-1">UPTIME</div>
                        <div className="text-xl font-light">{api.uptime_percentage?.toFixed(1) || 0}%</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600 tracking-wider mb-1">RESPONSE TIME</div>
                        <div className="text-xl font-light">{api.avg_response_time || 0}ms</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-600 tracking-wider mb-1">RATING</div>
                        <div className="text-xl font-light">★ {api.rating?.toFixed(1) || '0.0'}</div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/apis/${api.id}`);
                    }}
                    className="ml-6 flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors border border-gray-800 hover:border-gray-600 px-4 py-2"
                  >
                    <Eye size={14} />
                    VIEW
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="mb-6">
              <Activity className="mx-auto text-gray-700" size={64} />
            </div>
            <h3 className="text-2xl font-light mb-3">No APIs Yet</h3>
            <p className="text-gray-500 mb-6">
              Start building your API marketplace presence by creating your first API listing
            </p>
            <button
              onClick={handleCreateAPI}
              className="bg-white text-black hover:bg-gray-100 font-medium px-8 py-3 rounded-lg transition-colors inline-flex items-center gap-2"
            >
              <Plus size={16} />
              CREATE YOUR FIRST API
            </button>
          </div>
        )}
      </div>
    </>
  );
}
