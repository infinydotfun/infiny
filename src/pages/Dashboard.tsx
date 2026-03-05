import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Agent, DashboardStats } from '../types';
import VideoBackground from '../components/VideoBackground';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 3.87,
    activeAgents: 2,
    totalExecutions: 27,
    marketplaceAgents: 2,
  });
  const [topAgents, setTopAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      const { data: agents } = await supabase
        .from('agents')
        .select('*')
        .eq('is_active', true)
        .order('revenue', { ascending: false })
        .limit(5);

      if (agents && agents.length > 0) {
        const totalRevenue = agents.reduce((sum, agent) => sum + Number(agent.revenue), 0);
        const totalExecutions = agents.reduce((sum, agent) => sum + agent.executions, 0);

        setStats({
          totalRevenue,
          activeAgents: agents.length,
          totalExecutions,
          marketplaceAgents: agents.length,
        });
        setTopAgents(agents);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <VideoBackground />
      <div className="relative min-h-screen pt-32 px-8 animate-fadeIn">
        <h1 className="text-7xl font-light tracking-wider mb-16">DASHBOARD</h1>

        <div className="grid grid-cols-4 gap-6 mb-16 max-w-7xl">
          <div className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6 hover:bg-black/60 transition-all duration-300">
            <div className="text-xs text-gray-500 tracking-wider mb-4">TOTAL REVENUE</div>
            <div className="text-4xl font-light mb-1">${stats.totalRevenue.toFixed(2)}</div>
            <div className="text-xs text-gray-600 tracking-wider">USDC</div>
          </div>

          <div className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6 hover:bg-black/60 transition-all duration-300">
            <div className="text-xs text-gray-500 tracking-wider mb-4">ACTIVE AGENTS</div>
            <div className="text-4xl font-light">{stats.activeAgents}</div>
            <div className="text-xs text-gray-600 tracking-wider">LIVE</div>
          </div>

          <div className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6 hover:bg-black/60 transition-all duration-300">
            <div className="text-xs text-gray-500 tracking-wider mb-4">EXECUTIONS</div>
            <div className="text-4xl font-light">{stats.totalExecutions}</div>
            <div className="text-xs text-gray-600 tracking-wider">TOTAL</div>
          </div>

          <div className="bg-black/40 backdrop-blur-sm border border-gray-800 p-6 hover:bg-black/60 transition-all duration-300">
            <div className="text-xs text-gray-500 tracking-wider mb-4">MARKETPLACE</div>
            <div className="text-4xl font-light">{stats.marketplaceAgents}</div>
            <div className="text-xs text-gray-600 tracking-wider">AGENTS</div>
          </div>
        </div>

        <div className="max-w-7xl">
          <h2 className="text-3xl font-light tracking-wider mb-8">TOP AGENTS</h2>
          <div className="bg-black/40 backdrop-blur-sm border border-gray-800">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left text-xs text-gray-500 tracking-wider px-6 py-4 font-normal">
                    AGENT
                  </th>
                  <th className="text-left text-xs text-gray-500 tracking-wider px-6 py-4 font-normal">
                    CATEGORY
                  </th>
                  <th className="text-left text-xs text-gray-500 tracking-wider px-6 py-4 font-normal">
                    PRICE
                  </th>
                  <th className="text-left text-xs text-gray-500 tracking-wider px-6 py-4 font-normal">
                    EXECUTIONS
                  </th>
                  <th className="text-left text-xs text-gray-500 tracking-wider px-6 py-4 font-normal">
                    REVENUE
                  </th>
                  <th className="text-left text-xs text-gray-500 tracking-wider px-6 py-4 font-normal">
                    STATUS
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : topAgents.length > 0 ? (
                  topAgents.map((agent, index) => (
                    <tr
                      key={agent.id}
                      className="border-b border-gray-800/50 hover:bg-black/40 transition-colors duration-200"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <td className="px-6 py-4 text-sm tracking-wide">{agent.name}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs tracking-wider text-gray-400">
                          {agent.category.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">${Number(agent.price).toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm">{agent.executions}</td>
                      <td className="px-6 py-4 text-sm">${Number(agent.revenue).toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs tracking-wider text-cyan-400">
                          DEPLOYED
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <>
                    <tr className="border-b border-gray-800/50 hover:bg-black/40 transition-colors duration-200">
                      <td className="px-6 py-4 text-sm tracking-wide">CODE HELPER</td>
                      <td className="px-6 py-4">
                        <span className="text-xs tracking-wider text-gray-400">CODE</span>
                      </td>
                      <td className="px-6 py-4 text-sm">$0.15</td>
                      <td className="px-6 py-4 text-sm">21</td>
                      <td className="px-6 py-4 text-sm">$3.15</td>
                      <td className="px-6 py-4">
                        <span className="text-xs tracking-wider text-cyan-400">DEPLOYED</span>
                      </td>
                    </tr>
                    <tr className="border-b border-gray-800/50 hover:bg-black/40 transition-colors duration-200">
                      <td className="px-6 py-4 text-sm tracking-wide">RESEARCHGUY</td>
                      <td className="px-6 py-4">
                        <span className="text-xs tracking-wider text-gray-400">RESEARCH</span>
                      </td>
                      <td className="px-6 py-4 text-sm">$0.12</td>
                      <td className="px-6 py-4 text-sm">6</td>
                      <td className="px-6 py-4 text-sm">$0.72</td>
                      <td className="px-6 py-4">
                        <span className="text-xs tracking-wider text-cyan-400">DEPLOYED</span>
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
