import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// Valores públicos do projeto (a chave "publishable" é feita para ir no navegador;
// a segurança vem das regras de Row Level Security no banco).
// O .env pode sobrescrever, por exemplo para apontar para outro projeto.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://svprpcakljgmhtfghwbm.supabase.co';
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_68HLI-rNcIqWugpsksS_CA_OnNnPGwh';

export const supabase = createClient(url, anonKey, {
  auth: {
    storage: Platform.OS === 'web' ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
    flowType: 'pkce',
  },
});
