// src/lib/backendClient.ts
// Helper for calling Flask backend endpoints from Next.js frontend

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
const DETECT_BASE_URL = process.env.NEXT_PUBLIC_DETECT_URL || 'http://localhost:5001'

function getCandidateBaseUrls(): string[] {
  const set = new Set<string>()
  if (BASE_URL) set.add(BASE_URL.replace(/\/$/, ''))
  set.add('http://localhost:5000')
  set.add('http://127.0.0.1:5000')
  return Array.from(set)
}

function getCandidateDetectBaseUrls(): string[] {
  const set = new Set<string>()
  if (DETECT_BASE_URL) set.add(DETECT_BASE_URL.replace(/\/$/, ''))
  // Try FastAPI defaults first
  set.add('http://localhost:5001')
  set.add('http://127.0.0.1:5001')
  // Fallback to Flask port if proxied or unified
  set.add('http://localhost:5000')
  set.add('http://127.0.0.1:5000')
  return Array.from(set)
}

async function fetchWithFallback(path: string, init: RequestInit) {
  const bases = getCandidateBaseUrls()
  let lastErr: any
  for (const base of bases) {
    const url = `${base}${path}`
    try {
      const res = await fetch(url, init)
      if (!res.ok) throw new Error(`Request failed ${res.status} ${res.statusText}`)
      return res
    } catch (e: any) {
      lastErr = e
      // Try next base
      // eslint-disable-next-line no-console
      console.warn(`Backend fetch failed at ${url}:`, e?.message || e)
    }
  }
  throw lastErr || new Error('All backend endpoints failed')
}

async function fetchWithFallbackDetect(path: string, init: RequestInit) {
  const bases = getCandidateDetectBaseUrls()
  console.log('🔍 Trying to connect to detect endpoints:', bases)
  let lastErr: any
  for (const base of bases) {
    const url = `${base}${path}`
    console.log(`🌐 Attempting fetch to: ${url}`)
    try {
      const res = await fetch(url, init)
      console.log(`✅ Fetch succeeded to ${url}:`, res.status, res.statusText)
      if (!res.ok) throw new Error(`Request failed ${res.status} ${res.statusText}`)
      return res
    } catch (e: any) {
      lastErr = e
      // eslint-disable-next-line no-console
      console.error(`❌ Detect fetch failed at ${url}:`, e?.message || e, e)
    }
  }
  console.error('💥 All detect endpoints failed! Last error:', lastErr)
  throw lastErr || new Error('All detect endpoints failed')
}

export async function predictFromBackend(base64Image: string) {
  const res = await fetchWithFallback('/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image }),
  });
  if (!res.ok) throw new Error('Backend /predict failed');
  return await res.json();
}

export async function generateSentence(words: string[]) {
  const res = await fetchWithFallback('/generate-sentence', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ words }),
  });
  if (!res.ok) throw new Error('Backend /generate-sentence failed');
  return await res.json();
}

export async function translateSentence(sentence: string, languages: string[]) {
  const res = await fetchWithFallback('/translate-sentence', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sentence, languages }),
  });
  if (!res.ok) throw new Error('Backend /translate-sentence failed');
  return await res.json();
}

export async function detectAlphabet(base64Image: string) {
  const res = await fetchWithFallbackDetect('/detect/alphabet', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image }),
  })
  if (!res.ok) throw new Error('Detect /alphabet failed')
  return await res.json()
}

export async function detectNumber(base64Image: string) {
  const res = await fetchWithFallbackDetect('/detect/number', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image }),
  })
  if (!res.ok) throw new Error('Detect /number failed')
  return await res.json()
}

export async function detectWord(base64Image: string) {
  const res = await fetchWithFallback('/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image }),
  })
  if (!res.ok) throw new Error('Predict /word failed')
  return await res.json()
}
