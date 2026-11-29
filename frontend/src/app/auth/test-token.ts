/** Unsigniertes Test-JWT mit den Claims, die das Backend ausstellt (nur für Unit-Tests). */
export function testToken(claims: Record<string, unknown>): string {
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64(claims)}.signature`;
}
