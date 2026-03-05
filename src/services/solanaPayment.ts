import { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';

const RECIPIENT_WALLET = 'NFUVADgsr7rTx2AcWm8nZbn6C2oD9eU3xfeKd6QFJxk';
const AGENT_CREATION_FEE_SOL = 0.01;
const COMMITMENT_LEVEL = 'confirmed';
const getHeliusEndpoint = () => {
  const apiKey = import.meta.env.VITE_HELIUS_API_KEY;
  return apiKey ? `https://mainnet.helius-rpc.com/?api-key=${apiKey}` : null;
};

const RPC_ENDPOINTS = [
  getHeliusEndpoint(),
  'https://api.mainnet-beta.solana.com',
].filter(Boolean) as string[];

export interface SolanaWallet {
  publicKey: PublicKey;
  signTransaction: (transaction: Transaction) => Promise<Transaction>;
  signAllTransactions?: (transactions: Transaction[]) => Promise<Transaction[]>;
  connection?: Connection;
}

export interface PaymentResult {
  success: boolean;
  signature?: string;
  error?: string;
}

export class SolanaPaymentService {
  private connection: Connection;
  private recipientPublicKey: PublicKey;
  private currentRpcIndex: number = 0;

  constructor(rpcEndpoint?: string) {
    const endpoint = rpcEndpoint || RPC_ENDPOINTS[0];
    this.connection = new Connection(endpoint, { commitment: COMMITMENT_LEVEL, confirmTransactionInitialTimeout: 60000 });
    this.recipientPublicKey = new PublicKey(RECIPIENT_WALLET);
  }

  private async tryWithFallback<T>(operation: (connection: Connection) => Promise<T>): Promise<T> {
    let lastError: Error | null = null;

    for (let i = 0; i < RPC_ENDPOINTS.length; i++) {
      const rpcIndex = (this.currentRpcIndex + i) % RPC_ENDPOINTS.length;
      const endpoint = RPC_ENDPOINTS[rpcIndex];

      try {
        const connection = new Connection(endpoint, { commitment: COMMITMENT_LEVEL, confirmTransactionInitialTimeout: 60000 });
        const result = await operation(connection);
        this.currentRpcIndex = rpcIndex;
        this.connection = connection;
        return result;
      } catch (error: any) {
        console.warn(`RPC endpoint ${endpoint} failed:`, error.message);
        lastError = error;
      }
    }

    throw lastError || new Error('All RPC endpoints failed');
  }

  async checkWalletBalance(walletPublicKey: PublicKey): Promise<number> {
    try {
      return await this.tryWithFallback(async (connection) => {
        const balance = await connection.getBalance(walletPublicKey);
        return balance / LAMPORTS_PER_SOL;
      });
    } catch (error: any) {
      console.error('Error checking wallet balance:', error);
      throw new Error(`Failed to check wallet balance: ${error.message}`);
    }
  }

  async createPaymentTransaction(
    wallet: SolanaWallet,
    amountInSol: number = AGENT_CREATION_FEE_SOL
  ): Promise<PaymentResult> {
    try {
      const connectionToUse = wallet.connection || this.connection;

      try {
        const balance = await connectionToUse.getBalance(wallet.publicKey);
        const balanceInSol = balance / LAMPORTS_PER_SOL;

        if (balanceInSol < amountInSol) {
          return {
            success: false,
            error: `Insufficient funds. You have ${balanceInSol.toFixed(4)} SOL but need ${amountInSol} SOL plus transaction fees (~0.000005 SOL)`,
          };
        }
      } catch (balanceError) {
        console.warn('Could not check balance, proceeding with transaction:', balanceError);
      }

      const { blockhash, lastValidBlockHeight } = await connectionToUse.getLatestBlockhash(COMMITMENT_LEVEL);

      const transaction = new Transaction({
        feePayer: wallet.publicKey,
        blockhash,
        lastValidBlockHeight,
      }).add(
        SystemProgram.transfer({
          fromPubkey: wallet.publicKey,
          toPubkey: this.recipientPublicKey,
          lamports: amountInSol * LAMPORTS_PER_SOL,
        })
      );

      const signedTransaction = await wallet.signTransaction(transaction);

      const signature = await connectionToUse.sendRawTransaction(
        signedTransaction.serialize(),
        {
          skipPreflight: false,
          preflightCommitment: COMMITMENT_LEVEL,
        }
      );

      const confirmation = await connectionToUse.confirmTransaction(
        {
          signature,
          blockhash,
          lastValidBlockHeight,
        },
        COMMITMENT_LEVEL
      );

      if (confirmation.value.err) {
        return {
          success: false,
          error: 'Transaction failed to confirm',
        };
      }

      return {
        success: true,
        signature,
      };
    } catch (error: any) {
      console.error('Payment transaction error:', error);

      if (error.message?.includes('User rejected')) {
        return {
          success: false,
          error: 'Transaction was rejected by user',
        };
      }

      if (error.message?.includes('Blockhash not found')) {
        return {
          success: false,
          error: 'Network error. Please try again',
        };
      }

      return {
        success: false,
        error: error.message || 'Payment failed. Please try again',
      };
    }
  }

  async verifyTransaction(signature: string): Promise<boolean> {
    try {
      const transaction = await this.connection.getTransaction(signature, {
        commitment: COMMITMENT_LEVEL,
      });

      if (!transaction || transaction.meta?.err) {
        return false;
      }

      const recipientAddress = this.recipientPublicKey.toBase58();
      const accountKeys = transaction.transaction.message.accountKeys.map(key => key.toBase58());

      return accountKeys.includes(recipientAddress);
    } catch (error) {
      console.error('Error verifying transaction:', error);
      return false;
    }
  }

  getExplorerUrl(signature: string, network: 'devnet' | 'mainnet-beta' = 'mainnet-beta'): string {
    return `https://explorer.solana.com/tx/${signature}?cluster=${network}`;
  }

  getAgentCreationFee(): number {
    return AGENT_CREATION_FEE_SOL;
  }
}

export const solanaPaymentService = new SolanaPaymentService();
