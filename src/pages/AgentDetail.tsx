import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Play, Copy } from 'lucide-react';
import { supabase } from '../lib/supabase';
import PaymentFlow from '../components/PaymentFlow';
import AgentExecutionTracker from '../components/AgentExecutionTracker';

import type { Agent } from '../types';

type CodeLanguage = 'python' | 'typescript' | 'javascript' | 'curl';

export default function AgentDetail() {
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const [executionId, setExecutionId] = useState<string | null>(null);
  const [inputQuery, setInputQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<CodeLanguage>('python');

  useEffect(() => {
    if (agentId) {
      fetchAgent();
    }
  }, [agentId]);

  const fetchAgent = async () => {
    try {
      const { data, error } = await supabase
        .from('agents')
        .select('*')
        .eq('id', agentId)
        .single();

      if (error) throw error;
      setAgent(data);
    } catch (err) {
      console.error('Failed to fetch agent:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExecute = () => {
    if (!inputQuery.trim()) {
      alert('Please enter a query');
      return;
    }
    setShowPayment(true);
  };

  const handlePaymentComplete = async (signature: string) => {
    setShowPayment(false);

    try {
      const { data, error } = await supabase
        .from('agent_executions')
        .insert({
          agent_id: agentId,
          status: 'processing',
          cost_usdc: agent?.price_usdc || agent?.price || 0,
          payment_required: true,
          transaction_signature: signature,
          input_data: { query: inputQuery },
        })
        .select()
        .single();

      if (error) throw error;
      setExecutionId(data.id);
    } catch (err) {
      console.error('Failed to create execution:', err);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
  };

  const getCodeExample = (language: CodeLanguage): string => {
    const agentPrice = agent?.price_usdc || agent?.price || 0;
    const agentCreator = agent?.creator || agent?.creator_id || '';

    switch (language) {
      case 'python':
        return `import requests
import json

# Your wallet (keep secure!)
keypair = Keypair.from_bytes(bytearray(YOUR_SECRET_KEY))
recipient = Pubkey.from_string("${agentCreator}")

# Step 1: Get payment requirements
response = requests.post(
    "https://api.labory.fun/api/agents/execute",
    json={
        "agent_id": "${agent?.id}",
        "input_data": {"query": "Your query here"},
    }
)

if response.status_code == 402:
    # Step 2: Create and send USDC transaction
    # ... transaction code here

    # Step 3: Retry with payment header
    payment_header = {
        "transaction_signature": signature,
        "amount": ${agentPrice},
    }

    response = requests.post(
        "https://api.labory.fun/api/agents/execute",
        json={"agent_id": "${agent?.id}", "input_data": {"query": "Your query here"}},
        headers={"X-Payment": json.dumps(payment_header)}
    )

    result = response.json()
    print(result)`;

      case 'typescript':
        return `import { Connection, Keypair, PublicKey } from '@solana/web3.js';

const connection = new Connection('https://api.mainnet-beta.solana.com');
const keypair = Keypair.fromSecretKey(YOUR_SECRET_KEY);
const recipient = new PublicKey("${agentCreator}");

// Step 1: Get payment requirements
const response = await fetch('https://api.labory.fun/api/agents/execute', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    agent_id: "${agent?.id}",
    input_data: { query: "Your query here" }
  })
});

if (response.status === 402) {
  // Step 2: Create and send USDC transaction
  // ... transaction code here

  // Step 3: Retry with payment header
  const retryResponse = await fetch('https://api.labory.fun/api/agents/execute', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Payment': JSON.stringify({
        transaction_signature: signature,
        amount: ${agentPrice}
      })
    },
    body: JSON.stringify({
      agent_id: "${agent?.id}",
      input_data: { query: "Your query here" }
    })
  });

  const result = await retryResponse.json();
  console.log(result);
}`;

      case 'javascript':
        return `const { Connection, Keypair, PublicKey } = require('@solana/web3.js');

const connection = new Connection('https://api.mainnet-beta.solana.com');
const keypair = Keypair.fromSecretKey(YOUR_SECRET_KEY);
const recipient = new PublicKey("${agentCreator}");

// Step 1: Get payment requirements
fetch('https://api.labory.fun/api/agents/execute', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    agent_id: "${agent?.id}",
    input_data: { query: "Your query here" }
  })
})
.then(async response => {
  if (response.status === 402) {
    // Step 2: Create and send USDC transaction
    // ... transaction code here

    // Step 3: Retry with payment header
    return fetch('https://api.labory.fun/api/agents/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Payment': JSON.stringify({
          transaction_signature: signature,
          amount: ${agentPrice}
        })
      },
      body: JSON.stringify({
        agent_id: "${agent?.id}",
        input_data: { query: "Your query here" }
      })
    });
  }
  return response;
})
.then(response => response.json())
.then(result => console.log(result));`;

      case 'curl':
        return `# Step 1: Get payment requirements
curl -X POST https://api.labory.fun/api/agents/execute \\
  -H "Content-Type: application/json" \\
  -d '{
    "agent_id": "${agent?.id}",
    "input_data": {"query": "Your query here"}
  }'

# If you get 402 Payment Required:
# Step 2: Create and send USDC transaction
# ... (use solana CLI or SDK)

# Step 3: Retry with payment header
curl -X POST https://api.labory.fun/api/agents/execute \\
  -H "Content-Type: application/json" \\
  -H 'X-Payment: {"transaction_signature":"YOUR_TX_SIGNATURE","amount":${agentPrice}}' \\
  -d '{
    "agent_id": "${agent?.id}",
    "input_data": {"query": "Your query here"}
  }'`;

      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black pt-24 px-6 flex items-center justify-center">
        <div className="text-gray-400">Loading agent...</div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen bg-black pt-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold mb-4">Agent Not Found</h2>
            <Link to="/dashboard/marketplace" className="text-gray-400 hover:text-white">
              ← Back to Marketplace
            </Link>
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
              <h1 className="text-5xl md:text-6xl font-light tracking-wide mb-4">
                {agent.name.toUpperCase()}
              </h1>
              <p className="text-gray-400 text-sm mb-2">{agent.description}</p>
              {agent.deployed && (
                <span className="inline-block bg-green-500/20 text-green-500 text-xs px-3 py-1 rounded-full">
                  DEPLOYED
                </span>
              )}
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500 mb-1">PRICE</div>
              <div className="text-3xl font-bold">${agent.price_usdc || agent.price}</div>
              <div className="text-xs text-gray-500">USDC</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-12">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="text-xs text-gray-500 mb-2 tracking-wider">EXECUTIONS</div>
              <div className="text-3xl font-bold">{agent.executions}</div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="text-xs text-gray-500 mb-2 tracking-wider">REVENUE</div>
              <div className="text-3xl font-bold">${agent.revenue.toFixed(2)}</div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="text-xs text-gray-500 mb-2 tracking-wider">SCORE</div>
              <div className="text-3xl font-bold">{agent.score || agent.rating || 0}%</div>
            </div>
          </div>
        </div>

        {executionId ? (
          <AgentExecutionTracker
            executionId={executionId}
            agentName={agent.name}
            onComplete={() => setExecutionId(null)}
          />
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 mb-12">
            <h2 className="text-2xl font-bold mb-6">EXECUTE AGENT</h2>

            <div className="mb-4">
              <label className="block text-xs text-gray-500 mb-2 tracking-wider">INPUT QUERY</label>
              <textarea
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder="Enter your query..."
                className="w-full bg-black border border-gray-700 rounded-lg p-4 text-white placeholder-gray-600 focus:border-gray-500 focus:outline-none resize-none h-32"
              />
            </div>

            <button
              onClick={handleExecute}
              className="w-full bg-white text-black hover:bg-gray-100 font-bold py-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Play size={18} />
              EXECUTE (${agent.price_usdc || agent.price} USDC)
            </button>
          </div>
        )}

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-8">
          <h2 className="text-2xl font-bold mb-6">API INTEGRATION</h2>
          <p className="text-gray-400 text-sm mb-6">
            Integrate this agent programmatically. The x402 payment protocol handles micropayments automatically.
          </p>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedLanguage('python')}
                  className={`text-xs font-bold tracking-wider pb-1 transition-colors ${
                    selectedLanguage === 'python'
                      ? 'text-white border-b-2 border-white'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  PYTHON
                </button>
                <button
                  onClick={() => setSelectedLanguage('typescript')}
                  className={`text-xs font-bold tracking-wider pb-1 transition-colors ${
                    selectedLanguage === 'typescript'
                      ? 'text-white border-b-2 border-white'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  TYPESCRIPT
                </button>
                <button
                  onClick={() => setSelectedLanguage('javascript')}
                  className={`text-xs font-bold tracking-wider pb-1 transition-colors ${
                    selectedLanguage === 'javascript'
                      ? 'text-white border-b-2 border-white'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  JAVASCRIPT
                </button>
                <button
                  onClick={() => setSelectedLanguage('curl')}
                  className={`text-xs font-bold tracking-wider pb-1 transition-colors ${
                    selectedLanguage === 'curl'
                      ? 'text-white border-b-2 border-white'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  CURL
                </button>
              </div>
              <button
                onClick={() => copyCode(getCodeExample(selectedLanguage))}
                className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors"
              >
                <Copy size={14} />
                COPY
              </button>
            </div>
            <pre className="bg-black border border-gray-800 rounded-lg p-6 overflow-x-auto">
              <code className="text-sm text-gray-300 font-mono leading-relaxed">
                {getCodeExample(selectedLanguage)}
              </code>
            </pre>
          </div>
        </div>
      </div>

      {showPayment && (
        <PaymentFlow
          agentName={agent.name}
          costUsdc={agent.price_usdc || agent.price}
          onPaymentComplete={handlePaymentComplete}
          onCancel={() => setShowPayment(false)}
        />
      )}
    </div>
  );
}
