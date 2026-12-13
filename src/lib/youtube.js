// Tiện ích xử lý link YouTube: phân tích link, tạo link nhúng, gửi lệnh tới player.

const VIDEO_ID = /^[\w-]{11}$/

/** "90", "1m30s", "1h2m3s" -> số giây */
export function parseStart(t) {
  if (!t) return 0
  if (/^\d+$/.test(t)) return Number(t)
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/)
  return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0
}

/**
 * Phân tích một dòng thành { id?, list?, start }. Trả về null nếu không nhận ra.
 * Hỗ trợ: mã video 11 ký tự, watch?v=, youtu.be, shorts, live, embed, playlist.
 */
export function parseYoutube(input) {
  const line = input.trim()
  if (!line) return null
  if (VIDEO_ID.test(line)) return { id: line, start: 0 }

  let u
  try {
    u = new URL(/^https?:\/\//.test(line) ? line : `https://${line}`)
  } catch {
    return null
  }

  const host = u.hostname.replace(/^(www|m|music)\./, '')
  const start = parseStart(u.searchParams.get('t') || u.searchParams.get('start'))
  const list = u.searchParams.get('list') || undefined
  let id = null

  if (host === 'youtu.be') {
    id = u.pathname.slice(1, 12)
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = u.searchParams.get('v')
    const m = u.pathname.match(/^\/(?:shorts|live|embed|v)\/([\w-]{11})/)
    if (!id && m) id = m[1]
  }

  if (id && VIDEO_ID.test(id)) return { id, list, start }
  if (list) return { list, start: 0 }
  return null
}

/** Phân tích nhiều dòng; trả về { items, invalid } */
export function parseLines(text, repeat = 1) {
  const items = []
  const invalid = []
  for (const line of text.split(/\n+/)) {
    if (!line.trim()) continue
    const v = parseYoutube(line)
    if (!v) {
      invalid.push(line.trim())
      continue
    }
    for (let i = 0; i < repeat; i++) items.push(v)
  }
  return { items, invalid }
}

/** Link nhúng (iframe) cho một video/playlist */
export function embedUrl(v, { autoplay, muted, loop }) {
  const p = new URLSearchParams({
    enablejsapi: '1',
    playsinline: '1',
    rel: '0',
    autoplay: autoplay ? '1' : '0',
    mute: muted ? '1' : '0',
  })
  if (window.location.protocol.startsWith('http')) p.set('origin', window.location.origin)
  if (v.start) p.set('start', String(v.start))

  if (v.id) {
    if (v.list) p.set('list', v.list)
    else if (loop) {
      // Lặp 1 video cần truyền playlist = chính video đó
      p.set('loop', '1')
      p.set('playlist', v.id)
    }
    return `https://www.youtube.com/embed/${v.id}?${p}`
  }

  p.set('list', v.list)
  if (loop) p.set('loop', '1')
  return `https://www.youtube.com/embed/videoseries?${p}`
}

/** Link xem trực tiếp trên YouTube */
export function watchUrl(v) {
  if (!v.id) return `https://www.youtube.com/playlist?list=${v.list}`
  const p = new URLSearchParams({ v: v.id })
  if (v.list) p.set('list', v.list)
  if (v.start) p.set('t', `${v.start}s`)
  return `https://www.youtube.com/watch?${p}`
}

/**
 * Gửi lệnh tới player qua postMessage (cần enablejsapi=1).
 * func: 'playVideo' | 'pauseVideo' | 'mute' | 'unMute' | 'seekTo' | 'setVolume' ...
 */
export function sendCommand(iframe, func, args = []) {
  iframe?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*')
}

/** Thông báo lỗi của YouTube IFrame Player (sự kiện onError) */
export const PLAYER_ERRORS = {
  2: 'Mã video không hợp lệ',
  5: 'Lỗi trình phát HTML5',
  100: 'Không tìm thấy (đã xoá hoặc riêng tư)',
  // YouTube trả 101/150 cho cả video tắt nhúng lẫn video không tồn tại
  101: 'Không phát được trong khung (tắt nhúng hoặc không tồn tại)',
  150: 'Không phát được trong khung (tắt nhúng hoặc không tồn tại)',
  153: 'Lỗi cấu hình trình phát (thiếu referrer)',
}

/**
 * Kiểm tra link qua oEmbed của YouTube (không cần mở video).
 * Trả về { ok, status, message, title?, author? }
 */
export async function checkLink(v) {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl(v))}`
  try {
    const res = await fetch(url)
    if (res.ok) {
      const data = await res.json()
      return { ok: true, status: res.status, message: 'Hoạt động', title: data.title, author: data.author_name }
    }
    const message =
      {
        400: 'Không tồn tại hoặc riêng tư',
        401: 'Chủ kênh không cho nhúng (vẫn xem được trên YouTube)',
        403: 'Bị hạn chế / riêng tư',
        404: 'Không tồn tại hoặc riêng tư',
      }[res.status] || `Lỗi HTTP ${res.status}`
    return { ok: false, status: res.status, message }
  } catch {
    return { ok: false, status: 0, message: 'Không kết nối được tới YouTube' }
  }
}
