/**
 * Funções compartilhadas de segurança e sanitização defensiva de URLs e texto.
 * Todas as rotinas de geração e transferência de arquivos para exportação foram removidas.
 */

/**
 * Sanitiza URLs para impedir esquemas perigosos (javascript:, data:, vbscript:).
 * Retorna '#' se a URL não for segura.
 */
export function sanitizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}

/**
 * Escapa caracteres HTML sensíveis em texto puro.
 */
export function escapeHtmlText(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
