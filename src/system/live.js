// Voice conversation with Gemini Live (audio in, audio out). Used by the Siri orb.
//
// - The browser never sees the real API key: /api/live-token returns a single-use ephemeral token
//   that is locked to the model, audio-only replies and Tanisha's grounded instructions.
// - Mic: getUserMedia -> AudioWorklet -> 16 kHz mono PCM16 chunks -> Live session.
// - Reply: 24 kHz PCM16 chunks -> Web Audio, queued back to back.
// - Barge-in: when Gemini says the turn was interrupted, playback stops and the queue is cleared.
// - Nothing is recorded or stored; every stream and track stops when the session ends.
// startLive() rejects (and cleans up) when voice is not possible, so the caller can fall back to
// the text assistant.

const IN_RATE = 16000
const OUT_RATE = 24000
const CHUNK = 1024 // samples at 16 kHz ≈ 64 ms per message

// The worklet downsamples whatever rate the mic runs at to 16 kHz and converts to PCM16.
const WORKLET = `
class Pcm16 extends AudioWorkletProcessor {
  constructor() { super(); this.ratio = sampleRate / ${IN_RATE}; this.phase = 0; this.acc = 0; this.cnt = 0; this.out = new Int16Array(${CHUNK}); this.n = 0; this.sq = 0; this.sn = 0 }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0]
    if (!ch) return true
    for (let i = 0; i < ch.length; i++) {
      const x = ch[i]
      this.sq += x * x; this.sn++
      this.acc += x; this.cnt++; this.phase += 1
      if (this.phase >= this.ratio) {
        this.phase -= this.ratio
        const v = Math.max(-1, Math.min(1, this.acc / this.cnt))
        this.acc = 0; this.cnt = 0
        this.out[this.n++] = v < 0 ? v * 0x8000 : v * 0x7fff
        if (this.n === ${CHUNK}) {
          const level = Math.sqrt(this.sq / this.sn)
          this.port.postMessage({ pcm: this.out.buffer, level }, [this.out.buffer])
          this.out = new Int16Array(${CHUNK}); this.n = 0; this.sq = 0; this.sn = 0
        }
      }
    }
    return true
  }
}
registerProcessor('pcm16-capture', Pcm16)
`

function toBase64(buf) {
  const bytes = new Uint8Array(buf)
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
  return btoa(s)
}
function fromBase64(b64) {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

export const liveSupported = () =>
  typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext) && !!navigator.mediaDevices?.getUserMedia && typeof AudioWorkletNode !== 'undefined'

// Must be called from a click/tap (or right after one): iOS only lets audio start inside a gesture.
// on: { state(s), level(n 0..1), end(reason), tool(name, args) -> { ok, message }, intro: bool }
// intro: the very first conversation starts with Siri introducing herself in one spoken line.
export async function startLive(on = {}) {
  if (!liveSupported()) throw new Error('unsupported')
  const AC = window.AudioContext || window.webkitAudioContext
  const ctx = new AC({ latencyHint: 'interactive' })
  ctx.resume().catch(() => {}) // inside the gesture, before any await (iOS)

  let ended = false
  let stream = null
  let node = null
  let source = null
  let session = null
  let timer = null
  let raf = 0
  let muted = false
  let inLevel = 0
  let speaking = false
  const playing = new Set()
  let playHead = 0

  const out = ctx.createGain()
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 512
  out.connect(analyser)
  analyser.connect(ctx.destination)
  const data = new Uint8Array(analyser.fftSize)

  const setState = (s) => !ended && on.state?.(s)

  function stopPlayback() {
    for (const src of playing) { try { src.stop() } catch { /* already stopped */ } }
    playing.clear()
    playHead = 0
    speaking = false
  }

  function end(reason = 'closed') {
    if (ended) return
    ended = true
    clearTimeout(timer)
    cancelAnimationFrame(raf)
    stopPlayback()
    try { node?.port.close() } catch { /* ignore */ }
    try { source?.disconnect(); node?.disconnect() } catch { /* ignore */ }
    stream?.getTracks().forEach((t) => t.stop())
    try { session?.close() } catch { /* ignore */ }
    ctx.close().catch(() => {})
    on.end?.(reason)
  }

  function play(b64) {
    const bytes = fromBase64(b64)
    const pcm = new Int16Array(bytes.buffer, 0, bytes.byteLength >> 1)
    if (!pcm.length) return
    const buf = ctx.createBuffer(1, pcm.length, OUT_RATE)
    const ch = buf.getChannelData(0)
    for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 0x8000
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.connect(out)
    const at = Math.max(ctx.currentTime + 0.04, playHead)
    src.start(at)
    playHead = at + buf.duration
    playing.add(src)
    speaking = true
    setState('speaking')
    src.onended = () => {
      playing.delete(src)
      if (!playing.size) { speaking = false; if (!ended) setState(muted ? 'muted' : 'listening') }
    }
  }

  // One loop drives the orb: speaker level while it talks, mic level while it listens.
  function meter() {
    if (ended) return
    let lvl = 0
    if (speaking) {
      analyser.getByteTimeDomainData(data)
      let sq = 0
      for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sq += v * v }
      lvl = Math.min(1, Math.sqrt(sq / data.length) * 4)
    } else if (!muted) {
      lvl = Math.min(1, inLevel * 6)
    }
    on.level?.(lvl)
    raf = requestAnimationFrame(meter)
  }

  try {
    setState('connecting')
    // Mic permission first (the browser asks the visitor), so a "no" never spends a token.
    // Echo cancellation keeps the orb from hearing itself.
    stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
    if (ended) return null
    const tok = await fetch('/api/live-token', { method: 'POST' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    if (ended) return null
    if (!tok?.token) throw new Error(tok?.reason || 'notoken')

    const blobUrl = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }))
    await ctx.audioWorklet.addModule(blobUrl)
    URL.revokeObjectURL(blobUrl)
    if (ended) return null

    const { GoogleGenAI, Modality } = await import('@google/genai')
    const ai = new GoogleGenAI({ apiKey: tok.token, httpOptions: { apiVersion: 'v1beta' } })
    let isOpen = false
    let heard = false // has Gemini answered at least once?
    session = await ai.live.connect({
      model: tok.model,
      config: { responseModalities: [Modality.AUDIO] },
      callbacks: {
        onopen: () => { isOpen = true },
        onmessage: (m) => {
          const sc = m.serverContent
          if (sc || m.toolCall) heard = true
          if (sc?.interrupted) { stopPlayback(); setState(muted ? 'muted' : 'listening') }
          for (const part of sc?.modelTurn?.parts || []) if (part.inlineData?.data) play(part.inlineData.data)
          // Site actions (open an app, brightness…): run them, then tell Gemini how it went.
          const fcs = m.toolCall?.functionCalls || []
          if (fcs.length) {
            const functionResponses = fcs.map((fc) => {
              let r
              try { r = on.tool?.(fc.name, fc.args || {}) || { ok: false, message: 'Not available.' } } catch { r = { ok: false, message: 'That did not work.' } }
              return { id: fc.id, name: fc.name, response: { ok: r.ok, result: r.message } }
            })
            try { session?.sendToolResponse({ functionResponses }) } catch { /* session closing */ }
          }
          if (m.goAway) end('timeup')
        },
        onerror: () => end(heard ? 'error' : 'unavailable'),
        // A refused setup (model gone, quota, bad token) closes the socket with an error code.
        onclose: (e) => end(!heard && e?.code && e.code !== 1000 ? 'unavailable' : 'closed'),
      },
    })
    if (!isOpen && !ended) await new Promise((r) => setTimeout(r, 300))
    if (ended) return null

    source = ctx.createMediaStreamSource(stream)
    node = new AudioWorkletNode(ctx, 'pcm16-capture')
    node.port.onmessage = (e) => {
      if (ended || !session) return
      inLevel = e.data.level
      let pcm = e.data.pcm
      // Mic off, or quiet sound while the orb is talking (its own echo), goes as silence.
      // Loud speech still gets through, so the visitor can interrupt.
      if (muted || (speaking && e.data.level < 0.05)) pcm = new ArrayBuffer(pcm.byteLength)
      try { session.sendRealtimeInput({ audio: { data: toBase64(pcm), mimeType: `audio/pcm;rate=${IN_RATE}` } }) } catch { end('error') }
    }
    source.connect(node)
    // The worklet must be pulled by the graph; route it through a silent gain.
    const sink = ctx.createGain()
    sink.gain.value = 0
    node.connect(sink)
    sink.connect(ctx.destination)

    if (on.intro) {
      // A short cue (not shown to the visitor) so Gemini speaks first; the reply is still audio.
      try { session.sendClientContent({ turns: [{ role: 'user', parts: [{ text: 'The visitor just said "Hey Siri" for the first time. Greet them in one short sentence: say you are Siri, Tanisha\'s assistant, and ask what they would like to know.' }] }], turnComplete: true }) } catch { /* fine without the intro */ }
    }
    timer = setTimeout(() => end('timeup'), Math.max(30, (tok.maxSeconds || 300) - 5) * 1000)
    setState('listening')
    meter()
  } catch (e) {
    const denied = e?.name === 'NotAllowedError' || e?.name === 'SecurityError'
    end(denied ? 'denied' : 'unavailable')
    throw e
  }

  return {
    stop: () => end('closed'),
    setMuted(v) {
      muted = v
      if (!speaking) setState(v ? 'muted' : 'listening')
    },
  }
}
