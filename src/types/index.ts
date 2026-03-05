export interface Agent {
  id: string;
  name: string;
  description: string;
  category: 'Research' | 'Code' | 'Finance' | 'Writing' | 'Data' | 'Other';
  price: number;
  price_usdc?: number;
  rating: number;
  score?: number;
  executions: number;
  revenue: number;
  creator_id: string;
  creator?: string;
  is_active: boolean;
  deployed?: boolean;
  created_at: string;
}

export interface API {
  id: string;
  name: string;
  description: string;
  category?: string;
  provider: string;
  wallet_address?: string;
  price: number;
  rating: number;
  endpoint: string;
  base_url?: string;
  documentation_url?: string;
  version?: string;
  is_active?: boolean;
  is_verified?: boolean;
  uptime_percentage?: number;
  avg_response_time?: number;
  total_calls?: number;
  total_revenue?: number;
  total_reviews?: number;
  creator_id: string;
  created_at: string;
  updated_at?: string;
}

export interface APIPricingModel {
  id: string;
  api_id: string;
  model_type: 'free' | 'freemium' | 'pay_per_call' | 'subscription';
  price_per_call: number;
  free_tier_limit: number;
  monthly_subscription_price: number;
  rate_limit_per_minute: number;
  rate_limit_per_day: number;
  rate_limit_per_month: number;
  is_active: boolean;
  created_at: string;
}

export interface APIEndpoint {
  id: string;
  api_id: string;
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  description: string;
  request_schema: any;
  response_schema: any;
  example_request: any;
  example_response: any;
  requires_auth: boolean;
  is_active: boolean;
  created_at: string;
}

export interface APIKey {
  id: string;
  api_id: string;
  user_wallet_address: string;
  key_hash: string;
  key_prefix: string;
  name: string;
  permissions: any;
  is_active: boolean;
  last_used_at?: string;
  expires_at?: string;
  created_at: string;
}

export interface APIReview {
  id: string;
  api_id: string;
  reviewer_wallet_address: string;
  rating: number;
  review_text?: string;
  reliability_score?: number;
  documentation_score?: number;
  performance_score?: number;
  is_verified_user: boolean;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  totalRevenue: number;
  activeAgents: number;
  totalExecutions: number;
  marketplaceAgents: number;
  activeAPIs?: number;
  totalAPICalls?: number;
}
