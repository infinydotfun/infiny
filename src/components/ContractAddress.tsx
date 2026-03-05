import { useState, useEffect } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ContractAddressData {
  id: string;
  name: string;
  address: string;
  blockchain: string;
  is_active: boolean;
  display_order: number;
}

export default function ContractAddress() {
  const [contracts, setContracts] = useState<ContractAddressData[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchContracts();
  }, []);

  const fetchContracts = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('contract_addresses')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (fetchError) throw fetchError;

      setContracts(data || []);
    } catch (err) {
      console.error('Error fetching contracts:', err);
      setError('Failed to load contract addresses');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (address: string, id: string) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatAddress = (address: string) => {
    if (address.length <= 16) return address;
    return `${address.slice(0, 8)}...${address.slice(-8)}`;
  };

  const getExplorerUrl = (address: string, blockchain: string) => {
    switch (blockchain.toLowerCase()) {
      case 'solana':
        return `https://explorer.solana.com/address/${address}`;
      case 'ethereum':
        return `https://etherscan.io/address/${address}`;
      case 'polygon':
        return `https://polygonscan.com/address/${address}`;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-4 bg-gray-800 rounded w-32 mb-2"></div>
        <div className="h-10 bg-gray-800 rounded"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500 text-sm">
        {error}
      </div>
    );
  }

  if (contracts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {contracts.map((contract) => {
        const explorerUrl = getExplorerUrl(contract.address, contract.blockchain);

        return (
          <div key={contract.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium text-gray-400 tracking-wider uppercase">
                {contract.name}
              </h3>
              <span className="text-[10px] text-gray-600 tracking-wider uppercase">
                {contract.blockchain}
              </span>
            </div>

            <div className="flex items-center gap-2 bg-black/40 border border-gray-800 p-3 rounded">
              <code className="flex-1 text-sm text-white font-mono break-all">
                {formatAddress(contract.address)}
              </code>

              <button
                onClick={() => copyToClipboard(contract.address, contract.id)}
                className="text-gray-400 hover:text-white transition-colors duration-200 flex-shrink-0"
                title="Copy address"
              >
                {copiedId === contract.id ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>

              {explorerUrl && (
                <a
                  href={explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors duration-200 flex-shrink-0"
                  title="View on explorer"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
