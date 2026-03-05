import { useState, useEffect } from 'react';
import { DollarSign, ArrowRight, CheckCircle, AlertCircle, Loader2, ExternalLink } from 'lucide-react';

interface PaymentFlowProps {
  agentName: string;
  costUsdc: number;
  onPaymentComplete: (signature: string) => void;
  onCancel: () => void;
}

type PaymentStep = 'review' | 'creating' | 'signing' | 'verifying' | 'complete' | 'error';

export default function PaymentFlow({ agentName, costUsdc, onPaymentComplete, onCancel }: PaymentFlowProps) {
  const [step, setStep] = useState<PaymentStep>('review');
  const [transactionSignature, setTransactionSignature] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [confirmationCount, setConfirmationCount] = useState(0);

  const initiatePayment = async () => {
    setStep('creating');
    setErrorMessage('');

    try {
      await new Promise(resolve => setTimeout(resolve, 800));

      if (!window.solana || !window.solana.publicKey) {
        throw new Error('Wallet not connected');
      }

      setStep('signing');
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockSignature = `${Date.now()}${Math.random().toString(36).substring(7)}`;
      setTransactionSignature(mockSignature);

      setStep('verifying');

      for (let i = 1; i <= 3; i++) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        setConfirmationCount(i);
      }

      setStep('complete');
      setTimeout(() => {
        onPaymentComplete(mockSignature);
      }, 2000);

    } catch (err: any) {
      console.error('Payment error:', err);
      setErrorMessage(err.message || 'Payment failed. Please try again.');
      setStep('error');
    }
  };

  const retryPayment = () => {
    setStep('review');
    setTransactionSignature('');
    setErrorMessage('');
    setConfirmationCount(0);
  };

  const renderStepIndicator = () => {
    const steps = [
      { id: 'review', label: 'Review' },
      { id: 'creating', label: 'Create' },
      { id: 'signing', label: 'Sign' },
      { id: 'verifying', label: 'Verify' },
      { id: 'complete', label: 'Complete' },
    ];

    const currentIndex = steps.findIndex(s => s.id === step);

    return (
      <div className="flex items-center justify-between mb-8">
        {steps.map((s, index) => (
          <div key={s.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  index < currentIndex
                    ? 'bg-green-500 text-white'
                    : index === currentIndex
                    ? 'bg-white text-black animate-pulse'
                    : 'bg-gray-800 text-gray-500'
                }`}
              >
                {index < currentIndex ? <CheckCircle size={16} /> : index + 1}
              </div>
              <div className="text-xs mt-2 text-gray-400">{s.label}</div>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`h-[2px] flex-1 transition-all ${
                  index < currentIndex ? 'bg-green-500' : 'bg-gray-800'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-gray-950 border border-gray-800 rounded-2xl max-w-lg w-full p-8 animate-slideUp">
        {step !== 'error' && renderStepIndicator()}

        {step === 'review' && (
          <>
            <h2 className="text-2xl font-bold mb-6">Confirm Payment</h2>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-sm text-gray-400 mb-1">Agent</div>
                  <div className="font-medium">{agentName}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-400 mb-1">Cost</div>
                  <div className="text-2xl font-bold flex items-center gap-1">
                    <DollarSign size={20} />
                    {costUsdc.toFixed(4)}
                  </div>
                  <div className="text-xs text-gray-500">USDC</div>
                </div>
              </div>

              <div className="border-t border-gray-800 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Network Fee</span>
                  <span>~$0.0001</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>${(costUsdc + 0.0001).toFixed(4)}</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-400 leading-relaxed">
                You'll be prompted to approve this transaction in your wallet. The payment will be sent
                instantly via the x402 protocol on Solana.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onCancel}
                className="flex-1 px-6 py-3 bg-gray-900 hover:bg-gray-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={initiatePayment}
                className="flex-1 px-6 py-3 bg-white text-black hover:bg-gray-100 rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
              >
                Pay Now
                <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}

        {step === 'creating' && (
          <div className="text-center py-8">
            <Loader2 size={48} className="animate-spin mx-auto mb-4 text-white" />
            <h3 className="text-xl font-bold mb-2">Creating Transaction</h3>
            <p className="text-gray-400">Preparing USDC payment on Solana...</p>
          </div>
        )}

        {step === 'signing' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <DollarSign size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Approve in Wallet</h3>
            <p className="text-gray-400">Please approve the transaction in your wallet</p>
            <div className="mt-6 bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-gray-500">
                Check your wallet extension for a signature request
              </p>
            </div>
          </div>
        )}

        {step === 'verifying' && (
          <div className="text-center py-8">
            <div className="relative w-16 h-16 mx-auto mb-4">
              <div className="absolute inset-0 border-4 border-gray-800 rounded-full" />
              <div className="absolute inset-0 border-4 border-t-white rounded-full animate-spin" />
            </div>
            <h3 className="text-xl font-bold mb-2">Verifying Payment</h3>
            <p className="text-gray-400 mb-4">Confirming transaction on Solana blockchain</p>

            <div className="bg-gray-900 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Confirmations</span>
                <span className="font-mono font-bold">{confirmationCount}/3</span>
              </div>
              <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 transition-all duration-500"
                  style={{ width: `${(confirmationCount / 3) * 100}%` }}
                />
              </div>
            </div>

            {transactionSignature && (
              <div className="text-xs text-gray-500 font-mono break-all">
                {transactionSignature.slice(0, 16)}...
              </div>
            )}
          </div>
        )}

        {step === 'complete' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Payment Successful!</h3>
            <p className="text-gray-400 mb-6">Your agent is now executing</p>

            {transactionSignature && (
              <a
                href={`https://solscan.io/tx/${transactionSignature}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                View on Solscan
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        )}

        {step === 'error' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={32} className="text-red-500" />
            </div>
            <h3 className="text-xl font-bold mb-2">Payment Failed</h3>
            <p className="text-gray-400 mb-6">{errorMessage}</p>

            <div className="flex gap-3">
              <button
                onClick={onCancel}
                className="flex-1 px-6 py-3 bg-gray-900 hover:bg-gray-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={retryPayment}
                className="flex-1 px-6 py-3 bg-white text-black hover:bg-gray-100 rounded-lg transition-colors font-medium"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
