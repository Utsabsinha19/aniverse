'use server';

import { createClient } from '@/core/clients/supabase-server';
import { Anime } from '@/types/anime';

export interface StreamingSource {
  platform: 'CRUNCHYROLL' | 'NETFLIX' | 'HULU' | 'HIDIVE' | 'PRIME';
  url: string;
  geo_regions: string[];
  is_dubbed: boolean;
  is_subbed: boolean;
}

export async function getStreamingSources(malId: number) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('streaming_sources')
    .select('platform, url, geo_regions, is_dubbed, is_subbed')
    .eq('mal_id', malId);

  if (error) throw error;

  return (data || []) as StreamingSource[];
}
