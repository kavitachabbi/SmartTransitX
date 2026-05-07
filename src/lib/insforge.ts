import { createClient } from '@insforge/sdk';

export const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL || 'https://8usfs232.us-east.insforge.app',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_PUBLIC_KEY || 'ik_638e6bf012d4915d3c815bb1b7e018c9'
});
