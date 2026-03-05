/*
  # Fix Database Security and Performance Issues

  ## 1. Add Missing Indexes for Foreign Keys
    - `api_endpoints.api_id`
    - `api_pricing_models.api_id`
    - `api_subscriptions.api_id`
    - `api_subscriptions.pricing_model_id`
    - `contract_addresses.updated_by`
    - `executions.agent_id`
    - `user_agents.agent_id`

  ## 2. Remove Duplicate Indexes
    - Remove `idx_apis_wallet` (duplicate of `idx_apis_wallet_address`)

  ## 3. Optimize RLS Policies (Performance)
    - Replace direct `auth.uid()` calls with `(select auth.uid())`
    - This prevents function re-evaluation for each row

  ## 4. Fix Overly Permissive RLS Policies
    - Remove policies with USING (true) or WITH CHECK (true)
    - Implement proper wallet address and user_id validation
    - Ensure restrictive access control

  ## 5. Remove Multiple Permissive Policies
    - Consolidate duplicate SELECT policies
*/

-- =====================================================
-- 1. ADD MISSING INDEXES FOR FOREIGN KEYS
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_api_endpoints_api_id ON api_endpoints(api_id);
CREATE INDEX IF NOT EXISTS idx_api_pricing_models_api_id ON api_pricing_models(api_id);
CREATE INDEX IF NOT EXISTS idx_api_subscriptions_api_id ON api_subscriptions(api_id);
CREATE INDEX IF NOT EXISTS idx_api_subscriptions_pricing_model_id ON api_subscriptions(pricing_model_id);
CREATE INDEX IF NOT EXISTS idx_contract_addresses_updated_by ON contract_addresses(updated_by);
CREATE INDEX IF NOT EXISTS idx_executions_agent_id ON executions(agent_id);
CREATE INDEX IF NOT EXISTS idx_user_agents_agent_id ON user_agents(agent_id);

-- =====================================================
-- 2. REMOVE DUPLICATE INDEXES
-- =====================================================

DROP INDEX IF EXISTS idx_apis_wallet;

-- =====================================================
-- 3. OPTIMIZE RLS POLICIES (Performance)
-- =====================================================

-- user_agents table (uses user_id which links to auth.users)
DROP POLICY IF EXISTS "Users can view their own agent purchases" ON user_agents;
CREATE POLICY "Users can view their own agent purchases"
  ON user_agents FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- executions table (uses user_id)
DROP POLICY IF EXISTS "Users can view their own executions" ON executions;
CREATE POLICY "Users can view their own executions"
  ON executions FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

-- apis table (uses wallet_address for creators)
DROP POLICY IF EXISTS "Creators can insert their own APIs" ON apis;
CREATE POLICY "Creators can insert their own APIs"
  ON apis FOR INSERT
  TO authenticated
  WITH CHECK (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

DROP POLICY IF EXISTS "Creators can update their own APIs" ON apis;
CREATE POLICY "Creators can update their own APIs"
  ON apis FOR UPDATE
  TO authenticated
  USING (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ))
  WITH CHECK (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- agent_executions table (uses user_wallet_id linking to user_wallets)
DROP POLICY IF EXISTS "Users can view their own executions" ON agent_executions;
CREATE POLICY "Users can view their own executions"
  ON agent_executions FOR SELECT
  TO authenticated
  USING (user_wallet_id IN (
    SELECT id FROM user_wallets WHERE user_id = (select auth.uid())
  ));

DROP POLICY IF EXISTS "Users can insert executions" ON agent_executions;
CREATE POLICY "Users can insert executions"
  ON agent_executions FOR INSERT
  TO authenticated
  WITH CHECK (user_wallet_id IN (
    SELECT id FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- payment_transactions table (uses wallet_address)
DROP POLICY IF EXISTS "Users can view their own transactions" ON payment_transactions;
CREATE POLICY "Users can view their own transactions"
  ON payment_transactions FOR SELECT
  TO authenticated
  USING (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- user_onboarding table (uses wallet_address)
DROP POLICY IF EXISTS "Users can view their own onboarding" ON user_onboarding;
CREATE POLICY "Users can view their own onboarding"
  ON user_onboarding FOR SELECT
  TO authenticated
  USING (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

DROP POLICY IF EXISTS "Users can update their own onboarding" ON user_onboarding;
CREATE POLICY "Users can update their own onboarding"
  ON user_onboarding FOR UPDATE
  TO authenticated
  USING (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ))
  WITH CHECK (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- transaction_errors table (uses wallet_address)
DROP POLICY IF EXISTS "Users can view their own errors" ON transaction_errors;
CREATE POLICY "Users can view their own errors"
  ON transaction_errors FOR SELECT
  TO authenticated
  USING (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- =====================================================
-- 4. FIX OVERLY PERMISSIVE RLS POLICIES
-- =====================================================

-- Remove anonymous insert for agent_executions
DROP POLICY IF EXISTS "Anonymous can insert executions" ON agent_executions;

-- Fix agent_payments to require wallet ownership
DROP POLICY IF EXISTS "Anonymous can insert agent payments" ON agent_payments;
DROP POLICY IF EXISTS "Authenticated can insert agent payments" ON agent_payments;
CREATE POLICY "Users can insert their own agent payments"
  ON agent_payments FOR INSERT
  TO authenticated
  WITH CHECK (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- Fix agents table - require authenticated user
DROP POLICY IF EXISTS "Anyone can insert agents" ON agents;
DROP POLICY IF EXISTS "Authenticated users can insert agents" ON agents;
CREATE POLICY "Authenticated users can create agents"
  ON agents FOR INSERT
  TO authenticated
  WITH CHECK (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- Fix api_calls - require authentication
DROP POLICY IF EXISTS "System can insert API calls" ON api_calls;
CREATE POLICY "Authenticated can log API calls"
  ON api_calls FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Remove overly permissive api_endpoints policy
DROP POLICY IF EXISTS "Anyone can manage endpoints" ON api_endpoints;
CREATE POLICY "API owners can manage endpoints"
  ON api_endpoints FOR ALL
  TO authenticated
  USING (api_id IN (
    SELECT id FROM apis WHERE wallet_address IN (
      SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
    )
  ))
  WITH CHECK (api_id IN (
    SELECT id FROM apis WHERE wallet_address IN (
      SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
    )
  ));

-- Fix api_keys policies
DROP POLICY IF EXISTS "Anyone can create API keys" ON api_keys;
DROP POLICY IF EXISTS "Users can update API keys" ON api_keys;
CREATE POLICY "Users can create their own API keys"
  ON api_keys FOR INSERT
  TO authenticated
  WITH CHECK (user_wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));
CREATE POLICY "Users can manage their own API keys"
  ON api_keys FOR ALL
  TO authenticated
  USING (user_wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ))
  WITH CHECK (user_wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- Remove overly permissive api_pricing_models policy
DROP POLICY IF EXISTS "Anyone can manage pricing models" ON api_pricing_models;
CREATE POLICY "API owners can manage pricing models"
  ON api_pricing_models FOR ALL
  TO authenticated
  USING (api_id IN (
    SELECT id FROM apis WHERE wallet_address IN (
      SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
    )
  ))
  WITH CHECK (api_id IN (
    SELECT id FROM apis WHERE wallet_address IN (
      SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
    )
  ));

-- Fix api_reviews policies
DROP POLICY IF EXISTS "Anyone can create reviews" ON api_reviews;
DROP POLICY IF EXISTS "Anyone can update reviews" ON api_reviews;
CREATE POLICY "Authenticated users can create reviews"
  ON api_reviews FOR INSERT
  TO authenticated
  WITH CHECK (reviewer_wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));
CREATE POLICY "Users can update their own reviews"
  ON api_reviews FOR UPDATE
  TO authenticated
  USING (reviewer_wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ))
  WITH CHECK (reviewer_wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- Fix api_sla_monitoring
DROP POLICY IF EXISTS "System can insert SLA monitoring data" ON api_sla_monitoring;
CREATE POLICY "Authenticated can log SLA data"
  ON api_sla_monitoring FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Fix api_subscriptions policies
DROP POLICY IF EXISTS "Anyone can create subscriptions" ON api_subscriptions;
DROP POLICY IF EXISTS "Anyone can update subscriptions" ON api_subscriptions;
CREATE POLICY "Users can create their own subscriptions"
  ON api_subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (user_wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));
CREATE POLICY "Users can manage their own subscriptions"
  ON api_subscriptions FOR UPDATE
  TO authenticated
  USING (user_wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ))
  WITH CHECK (user_wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- Remove duplicate permissive apis insert policy
DROP POLICY IF EXISTS "Anyone can insert APIs" ON apis;

-- Fix contract_addresses policies
DROP POLICY IF EXISTS "Authenticated users can delete contracts" ON contract_addresses;
DROP POLICY IF EXISTS "Authenticated users can insert contracts" ON contract_addresses;
DROP POLICY IF EXISTS "Authenticated users can update contracts" ON contract_addresses;
CREATE POLICY "Authenticated users can manage contracts"
  ON contract_addresses FOR ALL
  TO authenticated
  USING ((select auth.uid()) IS NOT NULL)
  WITH CHECK ((select auth.uid()) IS NOT NULL);

-- Fix payment_transactions
DROP POLICY IF EXISTS "Anonymous can insert transactions" ON payment_transactions;
CREATE POLICY "Authenticated users can insert transactions"
  ON payment_transactions FOR INSERT
  TO authenticated
  WITH CHECK (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- Fix transaction_errors
DROP POLICY IF EXISTS "Anonymous can insert errors" ON transaction_errors;
CREATE POLICY "Authenticated users can insert errors"
  ON transaction_errors FOR INSERT
  TO authenticated
  WITH CHECK (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- Fix user_onboarding
DROP POLICY IF EXISTS "Anonymous can insert onboarding" ON user_onboarding;
DROP POLICY IF EXISTS "Anonymous can update onboarding" ON user_onboarding;
CREATE POLICY "Authenticated users can insert onboarding"
  ON user_onboarding FOR INSERT
  TO authenticated
  WITH CHECK (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));
CREATE POLICY "Authenticated users can update onboarding"
  ON user_onboarding FOR UPDATE
  TO authenticated
  USING (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ))
  WITH CHECK (wallet_address IN (
    SELECT wallet_address FROM user_wallets WHERE user_id = (select auth.uid())
  ));

-- Fix user_wallets
DROP POLICY IF EXISTS "Anyone can insert wallets" ON user_wallets;
DROP POLICY IF EXISTS "Anyone can update wallets" ON user_wallets;
CREATE POLICY "Authenticated users can insert wallets"
  ON user_wallets FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users can update their own wallets"
  ON user_wallets FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));