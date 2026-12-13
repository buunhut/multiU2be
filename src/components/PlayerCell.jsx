import { useEffect, useRef, useState } from 'react'
import { PLAYER_ERRORS, watchUrl } from '../lib/youtube'
import { loadYouTubeApi } from '../lib/ytApi'

const STATUS_LABEL = {
  loading: 'Đang tải…',
  ready: 'Sẵn sàng',
  playing: 'Đang phát',
  paused: 'Tạm dừng',
  buffering: 'Đang đệm…',
  ended: 'Đã hết',
}

export default function PlayerCell({ index, src, video, onRemove }) {
  const cellRef = useRef(null)
  const iframeRef = useRef(null)
  const [status, setStatus] = useState({ kind: 'loading' })

  // Gắn YouTube IFrame API vào iframe để theo dõi trạng thái / lỗi
  useEffect(() => {
    let active = true
    const update = (s) => active && setStatus(s)

    loadYouTubeApi().then((YT) => {
      if (!active || !iframeRef.current) return
      new YT.Player(iframeRef.current, {
        events: {
          onReady: () => update({ kind: 'ready' }),
          onError: (e) => update({ kind: 'error', message: PLAYER_ERRORS[e.data] || `Lỗi ${e.data}` }),
          onStateChange: (e) => {
            const map = { 0: 'ended', 1: 'playing', 2: 'paused', 3: 'buffering' }
            if (map[e.data]) update({ kind: map[e.data] })
          },
        },
      })
    })

    // Không gọi player.destroy(): hàm này sẽ xoá luôn iframe do React quản lý
    return () => {
      active = false
    }
  }, [src])

  const isError = status.kind === 'error'

  return (
    <div ref={cellRef} className={`player-cell${isError ? ' is-error' : ''}`}>
      <div className="player-cell__index">#{index}</div>
      <div className={`player-cell__status is-${status.kind}`}>
        {isError ? `✕ ${status.message}` : STATUS_LABEL[status.kind]}
      </div>
      <div className="player-cell__bar">
        <button title="Mở trên YouTube" onClick={() => window.open(watchUrl(video), '_blank')}>
          ↗
        </button>
        <button title="Toàn màn hình" onClick={() => cellRef.current?.requestFullscreen?.()}>
          ⛶
        </button>
        <button title="Đóng khung" onClick={onRemove}>
          ✕
        </button>
      </div>
      <iframe
        ref={iframeRef}
        src={src}
        title={`YouTube #${index}`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  )
}
