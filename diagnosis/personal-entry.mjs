// Temporary entry guard until the personal-only renewal replaces the UI.
// Keep archived institution definitions and saved sessions intact.
export function isPersonalSession(saved) {
  return saved?.run?.target === 'personal';
}

export function isOrganizationEntry({ search = '', hash = '' } = {}) {
  const values = new URLSearchParams(search);
  const organization = /^(organization|org|institution|department|team|기관|부서|기관 전체)$/i;
  for (const key of ['target', 'type', 'mode', 'scope']) {
    if (organization.test(values.get(key) || '')) return true;
  }
  if (/^C(?:0[6-9]|10)$/i.test(values.get('course') || '')) return true;
  let fragment = hash;
  try { fragment = decodeURIComponent(fragment); } catch { /* malformed legacy URL */ }
  return /(?:^|[#/?=&-])(organization|org|institution|C0[6-9]|C10)(?:$|[/?=&-])/i.test(fragment);
}
