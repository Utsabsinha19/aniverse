'use server';

import { createClient } from '@/core/clients/supabase-server';
import crypto from 'crypto';

export interface WebhookPayload {
  event: string;
  timestamp: string;
  data: Record<string, any>;
}

export async function dispatchWebhookEvent(userId: string, eventType: string, payload: Record<string, any>) {
  const supabase = createClient();

  const { data: endpoints, error: endpointErr } = await supabase
    .from('webhook_endpoints')
    .select('*')
    .match({ user_id: userId, is_active: true });

  if (endpointErr || !endpoints || endpoints.length === 0) {
    return { dispatched: 0, error: endpointErr?.message };
  }

  const results = await Promise.all(
    endpoints.map(async (endpoint) => {
      const webhookPayload: WebhookPayload = {
        event: eventType,
        timestamp: new Date().toISOString(),
        data: payload,
      };

      const signature = crypto
        .createHmac('sha256', endpoint.secret_key)
        .update(JSON.stringify(webhookPayload))
        .digest('hex');

      try {
        const response = await fetch(endpoint.target_url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-AniVerse-Signature': signature,
            'X-AniVerse-Event': eventType,
          },
          body: JSON.stringify(webhookPayload),
        });

        await supabase.from('webhook_deliveries').insert({
          endpoint_id: endpoint.id,
          event_type: eventType,
          payload: webhookPayload,
          response_code: response.status,
          status: response.ok ? 'DELIVERED' : 'FAILED',
          delivered_at: new Date().toISOString(),
        });

        return { endpointId: endpoint.id, status: response.ok ? 'DELIVERED' : 'FAILED' };
      } catch (err: any) {
        await supabase.from('webhook_deliveries').insert({
          endpoint_id: endpoint.id,
          event_type: eventType,
          payload: webhookPayload,
          response_code: 500,
          status: 'FAILED',
          delivered_at: new Date().toISOString(),
        });
        return { endpointId: endpoint.id, status: 'FAILED', error: err.message };
      }
    })
  );

  return {
    dispatched: results.filter(r => r.status === 'DELIVERED').length,
    total: results.length,
    details: results
  };
}
