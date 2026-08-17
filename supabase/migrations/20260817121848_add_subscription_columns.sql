/*
# Add subscription columns to businesses

## Overview
Prepares the subscription architecture by adding plan tracking columns to the
businesses table. No payment integration yet — these columns default to FREE
and are designed so backend rules can enforce access later.

## Changes
- `plan` (text, default 'FREE') — FREE / PRO / ENTERPRISE
- `subscription_status` (text, default 'active') — active / canceled / past_due / trialing
- `subscription_started_at` (timestamptz, nullable)
- `subscription_expires_at` (timestamptz, nullable)

## Security
No policy changes needed — existing business RLS policies already cover these
new columns since they're on the same table. The UPDATE policy already allows
owners to update their own business row.

## Notes
- Existing businesses get plan='FREE', subscription_status='active' by default.
- The frontend will never set plan directly from user input — only a backend
  function or migration should change plan values once payments are integrated.
*/

ALTER TABLE businesses
  ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'FREE',
  ADD COLUMN IF NOT EXISTS subscription_status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS subscription_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS subscription_expires_at timestamptz;
