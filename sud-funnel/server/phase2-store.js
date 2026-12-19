const SCHEMA = `CREATE TABLE IF NOT EXISTS cg_phase2_leads (
  id TEXT PRIMARY KEY, email TEXT NOT NULL, company TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cg_phase2_orders (
  id TEXT PRIMARY KEY, product TEXT NOT NULL, amount INTEGER NOT NULL,
  session_id TEXT UNIQUE, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL
);`
function createD1(env, request = fetch) {
  const { CG_D1_ACCOUNT_ID: account, CG_D1_DATABASE_ID: database, CG_D1_TOKEN: token } = env
  if (!/^[a-f0-9]{32}$/i.test(account || '') || !/^[a-f0-9-]{36}$/i.test(database || '') || !token) return null
  return {
    async query(sql, params = []) {
      const response = await request(`https://api.cloudflare.com/client/v4/accounts/${account}/d1/database/${database}/query`, {
        method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql, params }), signal: AbortSignal.timeout(8000)
      })
      const data = await response.json()
      if (!response.ok || !data.success || !data.result?.[0]?.success) throw new Error('storage unavailable')
      return data.result[0].results || []
    }
  }
}
module.exports = { createD1, SCHEMA }
