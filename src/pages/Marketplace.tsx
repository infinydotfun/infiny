import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Agent } from '../types';
import VideoBackground from '../components/VideoBackground';
import { ChevronRight } from 'lucide-react';

const categories = ['ALL', 'RESEARCH', 'CODE', 'FINANCE', 'WRITING', 'DATA', 'OTHER'];

export default function Marketplace() {
  const navigate = useNavigate();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAgents();
  }, [selectedCategory]);

  async function loadAgents() {
    try {
      let query = supabase.from('agents').select('*').eq('is_active', true);

      if (selectedCategory !== 'ALL') {
        query = query.eq('category', selectedCategory);
      }

      const { data } = await query.order('executions', { ascending: false });

      if (data && data.length > 0) {
        setAgents(data);
      } else {
        setAgents([
          {
            id: '1',
            name: 'CODE HELPER',
            description: 'This agent just helps write code mostly. in all languages',
            category: 'Code',
            price: 0.15,
            rating: 0,
            executions: 21,
            revenue: 3.15,
            creator_id: '',
            is_active: true,
            created_at: new Date().toISOString(),
          },
          {
            id: '2',
            name: 'RESEARCHGUY',
            description: 'researchguy',
            category: 'Research',
            price: 0.12,
            rating: 0,
            executions: 0,
            revenue: 0.0,
            creator_id: '',
            is_active: true,
            created_at: new Date().toISOString(),
          },
        ] as Agent[]);
      }
    } catch (error) {
      console.error('Error loading agents:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <VideoBackground />
      <div className="relative min-h-screen pt-32 px-8 animate-fadeIn">
        <h1 className="text-7xl font-light tracking-wider mb-12">MARKETPLACE</h1>

        <div className="max-w-5xl mb-8">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="SEARCH AGENTS..."
            className="w-full bg-transparent border border-gray-800 px-6 py-4 text-sm tracking-wider focus:outline-none focus:border-gray-600 transition-colors duration-200 placeholder-gray-700"
          />
        </div>

        <div className="flex space-x-4 mb-12">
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

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading...</div>
        ) : agents.length > 0 ? (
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
                    <div className="text-xs text-gray-600 tracking-wider mb-1">PRICE</div>
                    <div className="text-lg font-light">${Number(agent.price).toFixed(2)}</div>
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
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No agents found in this category</p>
          </div>
        )}
      </div>
    </>
  );
}
