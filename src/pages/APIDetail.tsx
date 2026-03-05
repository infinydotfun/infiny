import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Key, Activity, Clock, TrendingUp, FileText, Code, Play } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { API, APIEndpoint, APIPricingModel } from '../types';

export default function APIDetail() {
  const { apiId } = useParams<{ apiId: string }>();
  const navigate = useNavigate();
  const [api, setApi] = useState<API | null>(null);
  const [endpoints, setEndpoints] = useState<APIEndpoint[]>([]);
  const [pricingModel, setPricingModel] = useState<APIPricingModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'endpoints' | 'pricing' | 'playground'>('overview');

  useEffect(() => {
    if (apiId) {
      fetchAPIDetails();
    }
  }, [apiId]);

  const fetchAPIDetails = async () => {
    try {
      const { data: apiData, error: apiError } = await supabase
        .from('apis')
        .select('*')
        .eq('id', apiId)
        .maybeSingle();

      if (apiError) throw apiError;

      if (apiData) {
        setApi(apiData);

        const { data: endpointsData } = await supabase
          .from('api_endpoints')
          .select('*')
          .eq('api_id', apiId)
          .eq('is_active', true);

        if (endpointsData) setEndpoints(endpointsData);

        const { data: pricingData } = await supabase
          .from('api_pricing_models')
          .select('*')
          .eq('api_id', apiId)
          .eq('is_active', true)
          .maybeSingle();

        if (pricingData) setPricingModel(pricingData);
      }
    } catch (err) {
      console.error('Failed to fetch API details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-24 px-6 flex items-center justify-center">
        <div className="text-gray-400">Loading API details...</div>
      </div>
    );
  }

  if (!api) {
    return (
      <div className="min-h-screen bg-black pt-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold mb-4">API Not Found</h2>
            <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white">
              ← Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-24 px-6">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft size={16} />
          <span className="text-xs tracking-wider">BACK</span>
        </button>

        <div className="mb-12">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-5xl md:text-6xl font-light tracking-wide">
                  {api.name.toUpperCase()}
                </h1>
                {api.is_verified && (
                  <span className="text-sm bg-blue-500/20 text-blue-400 px-3 py-1 rounded">
                    VERIFIED
                  </span>
                )}
              </div>
              <p className="text-gray-400 text-sm mb-3">{api.description}</p>
              <div className="text-xs text-gray-600 tracking-wider">{api.provider}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500 mb-1">PRICE PER CALL</div>
              <div className="text-3xl font-bold">${api.price.toFixed(4)}</div>
              <div className="text-xs text-gray-500">USDC</div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-6 mb-12">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 tracking-wider">
                <TrendingUp size={14} />
                <span>TOTAL CALLS</span>
              </div>
              <div className="text-3xl font-bold">{api.total_calls?.toLocaleString() || 0}</div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 tracking-wider">
                <Activity size={14} />
                <span>UPTIME</span>
              </div>
              <div className="text-3xl font-bold">{api.uptime_percentage?.toFixed(1) || 0}%</div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2 tracking-wider">
                <Clock size={14} />
                <span>AVG RESPONSE</span>
              </div>
              <div className="text-3xl font-bold">{api.avg_response_time || 0}ms</div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="text-xs text-gray-500 mb-2 tracking-wider">RATING</div>
              <div className="text-3xl font-bold">★ {api.rating?.toFixed(1) || '0.0'}</div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex gap-4 border-b border-gray-800">
            {[
              { id: 'overview', label: 'OVERVIEW', icon: FileText },
              { id: 'endpoints', label: 'ENDPOINTS', icon: Code },
              { id: 'pricing', label: 'PRICING', icon: Key },
              { id: 'playground', label: 'PLAYGROUND', icon: Play },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-4 text-xs font-medium tracking-wider transition-all duration-200 relative ${
                  selectedTab === tab.id
                    ? 'text-white'
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
                {selectedTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-white" />
                )}
              </button>
            ))}
          </div>
        </div>

        {selectedTab === 'overview' && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold mb-6">API OVERVIEW</h2>
            <div className="space-y-6">
              <div>
                <div className="text-sm text-gray-500 mb-2">BASE URL</div>
                <div className="bg-black border border-gray-800 rounded p-4 font-mono text-sm">
                  {api.base_url || api.endpoint}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500 mb-2">VERSION</div>
                <div className="text-lg">{api.version || 'v1'}</div>
              </div>
              {api.documentation_url && (
                <div>
                  <div className="text-sm text-gray-500 mb-2">DOCUMENTATION</div>
                  <a
                    href={api.documentation_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 underline"
                  >
                    View Full Documentation →
                  </a>
                </div>
              )}
              <div>
                <div className="text-sm text-gray-500 mb-2">AUTHENTICATION</div>
                <div className="bg-black border border-gray-800 rounded p-4">
                  <p className="text-sm mb-2">API Key authentication via header:</p>
                  <code className="text-xs text-gray-400">Authorization: Bearer YOUR_API_KEY</code>
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'endpoints' && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold mb-6">AVAILABLE ENDPOINTS</h2>
            {endpoints.length > 0 ? (
              <div className="space-y-4">
                {endpoints.map(endpoint => (
                  <div key={endpoint.id} className="bg-black border border-gray-800 rounded p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`text-xs font-bold px-3 py-1 rounded ${
                        endpoint.method === 'GET' ? 'bg-green-500/20 text-green-400' :
                        endpoint.method === 'POST' ? 'bg-blue-500/20 text-blue-400' :
                        endpoint.method === 'PUT' ? 'bg-yellow-500/20 text-yellow-400' :
                        endpoint.method === 'DELETE' ? 'bg-red-500/20 text-red-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {endpoint.method}
                      </span>
                      <code className="font-mono text-sm">{endpoint.path}</code>
                    </div>
                    <p className="text-sm text-gray-400 mb-4">{endpoint.description}</p>
                    {endpoint.example_request && (
                      <div className="mb-3">
                        <div className="text-xs text-gray-500 mb-2">EXAMPLE REQUEST</div>
                        <pre className="bg-gray-950 border border-gray-800 rounded p-3 text-xs overflow-x-auto">
                          {JSON.stringify(endpoint.example_request, null, 2)}
                        </pre>
                      </div>
                    )}
                    {endpoint.example_response && (
                      <div>
                        <div className="text-xs text-gray-500 mb-2">EXAMPLE RESPONSE</div>
                        <pre className="bg-gray-950 border border-gray-800 rounded p-3 text-xs overflow-x-auto">
                          {JSON.stringify(endpoint.example_response, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                No endpoint documentation available yet
              </div>
            )}
          </div>
        )}

        {selectedTab === 'pricing' && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold mb-6">PRICING MODEL</h2>
            {pricingModel ? (
              <div className="space-y-6">
                <div>
                  <div className="text-sm text-gray-500 mb-2">MODEL TYPE</div>
                  <div className="text-lg uppercase">{pricingModel.model_type}</div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <div className="text-sm text-gray-500 mb-2">PRICE PER CALL</div>
                    <div className="text-2xl">${pricingModel.price_per_call.toFixed(4)} USDC</div>
                  </div>
                  {pricingModel.free_tier_limit > 0 && (
                    <div>
                      <div className="text-sm text-gray-500 mb-2">FREE TIER</div>
                      <div className="text-2xl">{pricingModel.free_tier_limit} calls/month</div>
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-4">RATE LIMITS</div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-black border border-gray-800 rounded p-4">
                      <div className="text-xs text-gray-500 mb-1">PER MINUTE</div>
                      <div className="text-xl">{pricingModel.rate_limit_per_minute}</div>
                    </div>
                    <div className="bg-black border border-gray-800 rounded p-4">
                      <div className="text-xs text-gray-500 mb-1">PER DAY</div>
                      <div className="text-xl">{pricingModel.rate_limit_per_day.toLocaleString()}</div>
                    </div>
                    <div className="bg-black border border-gray-800 rounded p-4">
                      <div className="text-xs text-gray-500 mb-1">PER MONTH</div>
                      <div className="text-xl">{pricingModel.rate_limit_per_month.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                No pricing information available
              </div>
            )}
          </div>
        )}

        {selectedTab === 'playground' && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold mb-6">API PLAYGROUND</h2>
            <p className="text-gray-400 text-sm mb-6">
              Test API endpoints directly from your browser. Generate an API key to get started.
            </p>
            <div className="text-center py-12">
              <button className="bg-white text-black hover:bg-gray-100 font-bold py-4 px-8 rounded-lg transition-colors">
                GENERATE API KEY
              </button>
              <p className="text-gray-500 text-xs mt-4">
                Connect your wallet to generate and manage API keys
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
