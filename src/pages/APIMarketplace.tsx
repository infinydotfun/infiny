import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { API } from '../types';
import VideoBackground from '../components/VideoBackground';
import { ChevronRight, Activity, Clock, TrendingUp } from 'lucide-react';

type SortOption = 'popular' | 'newest' | 'price-low' | 'price-high' | 'rating';

const categories = ['ALL', 'AI/ML', 'DATA', 'FINANCE', 'SOCIAL', 'UTILITIES', 'OTHER'];

export default function APIMarketplace() {
  const navigate = useNavigate();
  const [apis, setApis] = useState<API[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAPIs();
  }, [sortBy, selectedCategory]);

  async function loadAPIs() {
    try {
      setLoading(true);
      let query = supabase.from('apis').select('*').eq('is_active', true);

      if (selectedCategory !== 'ALL') {
        query = query.eq('category', selectedCategory);
      }

      switch (sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'price-low':
          query = query.order('price', { ascending: true });
          break;
        case 'price-high':
          query = query.order('price', { ascending: false });
          break;
        case 'rating':
          query = query.order('rating', { ascending: false });
          break;
        default:
          query = query.order('total_calls', { ascending: false });
      }

      const { data, error } = await query;

      if (error) throw error;

      if (data && data.length > 0) {
        setApis(data);
      } else {
        setApis([
          {
            id: '1',
            name: 'OPENAI API',
            description: 'Access GPT-4 and other OpenAI models with simplified authentication',
            category: 'AI/ML',
            provider: 'OPENAI',
            price: 0.002,
            rating: 4.8,
            endpoint: 'https://api.labory.fun/v1/openai',
            total_calls: 15420,
            uptime_percentage: 99.9,
            avg_response_time: 342,
            is_verified: true,
            is_active: true,
            creator_id: '',
            created_at: new Date().toISOString(),
          },
          {
            id: '2',
            name: 'WEATHER DATA',
            description: 'Real-time weather data and forecasts for any location worldwide',
            category: 'DATA',
            provider: 'WEATHERCO',
            price: 0.001,
            rating: 4.5,
            endpoint: 'https://api.labory.fun/v1/weather',
            total_calls: 8920,
            uptime_percentage: 99.5,
            avg_response_time: 180,
            is_verified: true,
            is_active: true,
            creator_id: '',
            created_at: new Date().toISOString(),
          },
          {
            id: '3',
            name: 'CRYPTO PRICES',
            description: 'Real-time cryptocurrency prices and market data across 100+ exchanges',
            category: 'FINANCE',
            provider: 'CRYPTODATA',
            price: 0.0015,
            rating: 4.7,
            endpoint: 'https://api.labory.fun/v1/crypto',
            total_calls: 12340,
            uptime_percentage: 99.8,
            avg_response_time: 245,
            is_verified: true,
            is_active: true,
            creator_id: '',
            created_at: new Date().toISOString(),
          },
          {
            id: '4',
            name: 'IMAGE GENERATION',
            description: 'AI-powered image generation and manipulation API',
            category: 'AI/ML',
            provider: 'IMAGEGEN',
            price: 0.05,
            rating: 4.6,
            endpoint: 'https://api.labory.fun/v1/images',
            total_calls: 5670,
            uptime_percentage: 98.9,
            avg_response_time: 1850,
            is_verified: false,
            is_active: true,
            creator_id: '',
            created_at: new Date().toISOString(),
          },
        ] as API[]);
      }
    } catch (error) {
      console.error('Error loading APIs:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredAPIs = apis.filter(api =>
    searchQuery === '' ||
    api.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    api.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    api.provider.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <VideoBackground />
      <div className="relative min-h-screen pt-32 px-8 animate-fadeIn">
        <h1 className="text-7xl font-light tracking-wider mb-12">API MARKETPLACE</h1>

        <div className="max-w-5xl mb-8">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="SEARCH APIS..."
            className="w-full bg-transparent border border-gray-800 px-6 py-4 text-sm tracking-wider focus:outline-none focus:border-gray-600 transition-colors duration-200 placeholder-gray-700"
          />
        </div>

        <div className="flex space-x-4 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-2 text-xs tracking-wider transition-all duration-200 ${
                selectedCategory === category
                  ? 'bg-white text-black'
                  : 'bg-transparent text-gray-500 border border-gray-800 hover:border-gray-600 hover:text-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mb-12">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="bg-transparent border border-gray-800 px-6 py-2 text-xs tracking-wider focus:outline-none focus:border-gray-600 transition-colors duration-200 cursor-pointer"
          >
            <option value="popular" className="bg-black">
              MOST POPULAR
            </option>
            <option value="newest" className="bg-black">
              NEWEST
            </option>
            <option value="price-low" className="bg-black">
              PRICE: LOW TO HIGH
            </option>
            <option value="price-high" className="bg-black">
              PRICE: HIGH TO LOW
            </option>
            <option value="rating" className="bg-black">
              HIGHEST RATED
            </option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading...</div>
        ) : filteredAPIs.length > 0 ? (
          <div className="grid grid-cols-2 gap-6 max-w-5xl">
            {filteredAPIs.map((api, index) => (
              <div
                key={api.id}
                onClick={() => navigate(`/apis/${api.id}`)}
                className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6 hover:bg-black/60 hover:border-gray-600 transition-all duration-300 cursor-pointer group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-light tracking-wider group-hover:text-white transition-colors">
                        {api.name.toUpperCase()}
                      </h3>
                      {api.is_verified && (
                        <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">
                          VERIFIED
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 font-mono mb-3">{api.description}</p>
                    <div className="text-xs text-gray-600 tracking-wider">{api.provider}</div>
                  </div>
                  <ChevronRight className="text-gray-700 group-hover:text-white transition-colors flex-shrink-0 ml-4" size={20} />
                </div>

                <div className="grid grid-cols-3 gap-3 py-4 border-t border-gray-800">
                  <div>
                    <div className="flex items-center gap-1 text-xs text-gray-600 tracking-wider mb-1">
                      <TrendingUp size={12} />
                      <span>CALLS</span>
                    </div>
                    <div className="text-lg font-light">{api.total_calls?.toLocaleString() || 0}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-xs text-gray-600 tracking-wider mb-1">
                      <Activity size={12} />
                      <span>UPTIME</span>
                    </div>
                    <div className="text-lg font-light">{api.uptime_percentage?.toFixed(1) || 0}%</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-xs text-gray-600 tracking-wider mb-1">
                      <Clock size={12} />
                      <span>SPEED</span>
                    </div>
                    <div className="text-lg font-light">{api.avg_response_time || 0}ms</div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-800 flex justify-between items-center">
                  <div>
                    <div className="text-xs text-gray-600 tracking-wider mb-1">PRICE PER CALL</div>
                    <div className="text-2xl font-light">${api.price.toFixed(4)} USDC</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-600 tracking-wider mb-1">RATING</div>
                    <div className="text-xl font-light">★ {api.rating?.toFixed(1) || '0.0'}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No APIs found</p>
          </div>
        )}
      </div>
    </>
  );
}
