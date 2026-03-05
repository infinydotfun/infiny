import { useState } from 'react';
import { X, Loader2, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { solanaPaymentService, SolanaWallet } from '../services/solanaPayment';
import { supabase } from '../lib/supabase';

interface CreateAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  walletAddress?: string;
}

type PaymentStep = 'form' | 'payment' | 'processing' | 'success' | 'error';

export default function CreateAgentModal({ isOpen, onClose, walletAddress }: CreateAgentModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    category: 'RESEARCH',
    goal: '',
    description: '',
  });

  const [paymentStep, setPaymentStep] = useState<PaymentStep>('form');
  const [transactionSignature, setTransactionSignature] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const categories = ['RESEARCH', 'CODE', 'FINANCE', 'WRITING', 'DATA', 'OTHER'];
  const AGENT_FEE = solanaPaymentService.getAgentCreationFee();

  const resetModal = () => {
    setFormData({
      name: '',
      category: 'RESEARCH',
      goal: '',
      description: '',
    });
    setPaymentStep('form');
    setTransactionSignature('');
    setErrorMessage('');
    setIsProcessing(false);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  const isFormValid = () => {
    return formData.name.trim() && formData.goal.trim() && formData.description.trim();
  };

  const handlePayment = async () => {
    if (!walletAddress) {
      setErrorMessage('Please connect your wallet first');
      setPaymentStep('error');
      return;
    }

    if (!isFormValid()) {
      setErrorMessage('Please fill in all required fields');
      setPaymentStep('error');
      return;
    }

    setPaymentStep('payment');
    setIsProcessing(true);
    setErrorMessage('');

    try {
      const wallet = window.solana;
      if (!wallet || !wallet.publicKey) {
        throw new Error('Wallet not connected');
      }

      const walletWithConnection: SolanaWallet = {
        publicKey: wallet.publicKey,
        signTransaction: wallet.signTransaction.bind(wallet),
        signAllTransactions: wallet.signAllTransactions?.bind(wallet),
        connection: (window.solana as any).connection,
      };

      const paymentResult = await solanaPaymentService.createPaymentTransaction(
        walletWithConnection,
        AGENT_FEE
      );

      if (!paymentResult.success) {
        setErrorMessage(paymentResult.error || 'Payment failed');
        setPaymentStep('error');
        setIsProcessing(false);
        return;
      }

      setTransactionSignature(paymentResult.signature!);
      setPaymentStep('processing');

      await createAgent(paymentResult.signature!);

      setPaymentStep('success');
    } catch (error: any) {
      console.error('Payment error:', error);
      setErrorMessage(error.message || 'An unexpected error occurred');
      setPaymentStep('error');
    } finally {
      setIsProcessing(false);
    }
  };

  const createAgent = async (txSignature: string) => {
    try {
      const { data: agentData, error: agentError } = await supabase
        .from('agents')
        .insert({
          name: formData.name,
          category: formData.category.toLowerCase(),
          description: formData.description,
          price: 0.10,
          is_active: true,
          wallet_address: walletAddress,
        })
        .select()
        .single();

      if (agentError) throw agentError;

      const { error: paymentError } = await supabase
        .from('agent_payments')
        .insert({
          agent_id: agentData.id,
          wallet_address: walletAddress,
          amount_sol: AGENT_FEE,
          transaction_signature: txSignature,
          payment_type: 'agent_creation',
          status: 'completed',
        });

      if (paymentError) {
        console.error('Failed to record payment:', paymentError);
      }

      const { error: executionError } = await supabase
        .from('agent_executions')
        .insert({
          agent_id: agentData.id,
          status: 'completed',
          cost_usdc: AGENT_FEE,
          input_data: {
            action: 'agent_creation',
            agent_name: formData.name,
            goal: formData.goal
          },
        });

      if (executionError) {
        console.error('Failed to record execution:', executionError);
      }
    } catch (error) {
      console.error('Error creating agent:', error);
      throw new Error('Failed to create agent in database');
    }
  };

  const renderFormStep = () => (
    <>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-3xl font-light tracking-wider mb-2">CREATE AGENT</h2>
          <p className="text-sm text-gray-400 font-mono">
            Describe your agent. AI generates the workflow. {AGENT_FEE} SOL fee.
          </p>
        </div>
        <button
          onClick={handleClose}
          className="text-gray-400 hover:text-white transition-colors duration-200 p-2 hover:bg-gray-900"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-xs text-gray-400 tracking-wider mb-2">
            AGENT NAME *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Research Assistant Pro"
            className="w-full bg-transparent border border-gray-800 px-4 py-3 text-gray-300 focus:outline-none focus:border-gray-600 transition-colors duration-200"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-400 tracking-wider mb-2">
            CATEGORY
          </label>
          <div className="relative">
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full bg-transparent border border-gray-800 px-4 py-3 text-white appearance-none cursor-pointer focus:outline-none focus:border-gray-600 transition-colors duration-200"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat} className="bg-black">
                  {cat}
                </option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-cyan-400">
              ▼
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-400 tracking-wider mb-2">
            AGENT GOAL *
          </label>
          <textarea
            value={formData.goal}
            onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
            placeholder="Describe what your agent should do..."
            rows={4}
            className="w-full bg-transparent border border-gray-800 px-4 py-3 text-gray-300 focus:outline-none focus:border-gray-600 transition-colors duration-200 resize-none"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-400 tracking-wider mb-2">
            DESCRIPTION *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Marketplace description..."
            rows={4}
            className="w-full bg-transparent border border-gray-800 px-4 py-3 text-gray-300 focus:outline-none focus:border-gray-600 transition-colors duration-200 resize-none"
          />
        </div>

        {!walletAddress && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded px-4 py-3 flex items-start gap-3">
            <AlertCircle size={20} className="text-yellow-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-yellow-400">
              Please connect your wallet to create an agent
            </p>
          </div>
        )}

        <button
          onClick={handlePayment}
          disabled={!walletAddress || !isFormValid() || isProcessing}
          className="w-full border border-gray-800 py-4 text-sm tracking-wider hover:bg-gray-900 transition-all duration-200 hover:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          {isProcessing ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 size={16} className="animate-spin" />
              PROCESSING...
            </span>
          ) : (
            `CREATE AGENT [${AGENT_FEE} SOL]`
          )}
        </button>
      </div>
    </>
  );

  const renderPaymentStep = () => (
    <>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-3xl font-light tracking-wider mb-2">CONFIRM PAYMENT</h2>
          <p className="text-sm text-gray-400 font-mono">
            Please approve the transaction in your wallet
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-gray-900 border border-gray-800 p-6 rounded space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-400 text-sm">Agent Creation Fee</span>
            <span className="text-white font-mono">{AGENT_FEE} SOL</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400 text-sm">Network Fee</span>
            <span className="text-white font-mono">~0.000005 SOL</span>
          </div>
          <div className="border-t border-gray-800 pt-4 flex justify-between items-center">
            <span className="text-white font-medium">Total</span>
            <span className="text-white font-mono font-bold">{AGENT_FEE} SOL</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 py-8">
          <Loader2 size={24} className="animate-spin text-cyan-400" />
          <p className="text-gray-400">Waiting for wallet confirmation...</p>
        </div>
      </div>
    </>
  );

  const renderProcessingStep = () => (
    <>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-3xl font-light tracking-wider mb-2">PROCESSING</h2>
          <p className="text-sm text-gray-400 font-mono">
            Creating your agent...
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <Loader2 size={48} className="animate-spin text-cyan-400" />
          <p className="text-gray-400 text-center">
            Transaction submitted. Creating agent on the platform...
          </p>
          {transactionSignature && (
            <a
              href={solanaPaymentService.getExplorerUrl(transactionSignature)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              View on Solana Explorer
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </>
  );

  const renderSuccessStep = () => (
    <>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-3xl font-light tracking-wider mb-2">SUCCESS!</h2>
          <p className="text-sm text-gray-400 font-mono">
            Your agent has been created
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <CheckCircle size={64} className="text-green-500" />
          <p className="text-white text-lg font-medium">{formData.name}</p>
          <p className="text-gray-400 text-center max-w-md">
            Your agent has been successfully created and is now available in your agents list.
          </p>
          {transactionSignature && (
            <a
              href={solanaPaymentService.getExplorerUrl(transactionSignature)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-2 mt-4"
            >
              View Transaction
              <ExternalLink size={14} />
            </a>
          )}
        </div>

        <button
          onClick={handleClose}
          className="w-full border border-gray-800 py-4 text-sm tracking-wider hover:bg-gray-900 transition-all duration-200 hover:border-gray-600"
        >
          DONE
        </button>
      </div>
    </>
  );

  const renderErrorStep = () => (
    <>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-3xl font-light tracking-wider mb-2">ERROR</h2>
          <p className="text-sm text-gray-400 font-mono">
            Something went wrong
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-red-500/10 border border-red-500/20 rounded p-6 flex items-start gap-4">
          <AlertCircle size={24} className="text-red-500 flex-shrink-0" />
          <div className="space-y-2">
            <p className="text-red-400 font-medium">Payment Failed</p>
            <p className="text-sm text-red-400/80">{errorMessage}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setPaymentStep('form')}
            className="flex-1 border border-gray-800 py-4 text-sm tracking-wider hover:bg-gray-900 transition-all duration-200 hover:border-gray-600"
          >
            TRY AGAIN
          </button>
          <button
            onClick={handleClose}
            className="flex-1 border border-gray-800 py-4 text-sm tracking-wider hover:bg-gray-900 transition-all duration-200 hover:border-gray-600"
          >
            CANCEL
          </button>
        </div>
      </div>
    </>
  );

  const renderStep = () => {
    switch (paymentStep) {
      case 'form':
        return renderFormStep();
      case 'payment':
        return renderPaymentStep();
      case 'processing':
        return renderProcessingStep();
      case 'success':
        return renderSuccessStep();
      case 'error':
        return renderErrorStep();
      default:
        return renderFormStep();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={paymentStep === 'form' || paymentStep === 'success' || paymentStep === 'error' ? handleClose : undefined}
      />
      <div className="relative bg-black border border-gray-800 w-full max-w-3xl mx-4 animate-fadeIn">
        <div className="p-8">
          {renderStep()}
        </div>
      </div>
    </div>
  );
}
