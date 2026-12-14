import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();

// Para ativar outro provedor (ex.: 'apple'), configure-o no Supabase e acrescente aqui e um botão no login.
export type LoginProvider = 'google';

const NAMES: Record<LoginProvider, string> = { google: 'O Google' };

/**
 * Login via Supabase (OAuth) (fluxo PKCE).
 * No celular abre o navegador do sistema e volta para o app pelo esquema `metadesign://`.
 */
export async function signIn(provider: LoginProvider): Promise<void> {
  if (Platform.OS === 'web') {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
    return;
  }

  const redirectTo = makeRedirectUri({ scheme: 'metadesign', path: 'auth/callback' });
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return; // usuário cancelou

  const url = new URL(result.url);
  const code = url.searchParams.get('code');
  const errDesc = url.searchParams.get('error_description');
  if (errDesc) throw new Error(errDesc);
  if (!code) throw new Error(`${NAMES[provider]} não devolveu o código de login.`);

  const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
  if (exErr) throw exErr;
}
