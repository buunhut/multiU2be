import { forwardRef } from 'react'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { MOBILE, TABLET } from '../lib/breakpoints'
import PlayerCell from './PlayerCell'
import './PlayerGrid.scss'

/** Chọn số cột tự động theo số khung */
function autoColumns(n) {
  if (n <= 1) return 1
  if (n <= 4) return 2
  if (n <= 9) return 3
  if (n <= 16) return 4
  if (n <= 25) return 5
  return 6
}

const PlayerGrid = forwardRef(function PlayerGrid({ players, cols, onRemove }, ref) {
  const isMobile = useMediaQuery(MOBILE)
  const isTablet = useMediaQuery(TABLET)

  if (!players.length) {
    return (
      <div className="player-grid__empty">
        Dán link YouTube ở trên rồi bấm <b>Mở khung hình</b>.
        <br />
        <br />
        Mẹo: trình duyệt chỉ cho tự phát khi video <b>tắt tiếng</b>. Bật tiếng sau bằng nút 🔊.
      </div>
    )
  }

  // Màn hình nhỏ thì giới hạn số cột để khung không quá bé
  const maxCols = isMobile ? 2 : isTablet ? 4 : Infinity
  const wanted = cols === 'auto' ? (isMobile ? 1 : autoColumns(players.length)) : Number(cols)
  const columns = Math.min(wanted, maxCols, players.length)

  return (
    <main ref={ref} className="player-grid" style={{ '--cols': columns }}>
      {players.map((p, i) => (
        <PlayerCell key={p.key} index={i + 1} src={p.src} video={p.video} onRemove={() => onRemove(p.key)} />
      ))}
    </main>
  )
})

export default PlayerGrid
