export async function getHealth() {
  const res = await fetch('/api/health')
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Could not check whether submissions are available.')
  return data
}

export async function post(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
  if (data.ok !== true) throw new Error('The server did not confirm that this was saved.')
  return data
}
