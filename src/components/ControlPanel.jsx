import './ControlPanel.scss'

const COLUMN_OPTIONS = ['auto', 1, 2, 3, 4, 5, 6, 8]

const PLACEHOLDER = `Dán link YouTube, mỗi dòng 1 link. Ví dụ:
https://www.youtube.com/watch?v=xxxxxxxxxxx
https://youtu.be/xxxxxxxxxxx?t=90
https://www.youtube.com/shorts/xxxxxxxxxxx
https://www.youtube.com/live/xxxxxxxxxxx
https://www.youtube.com/playlist?list=PLxxxxxxxx`

export default function ControlPanel({
  settings,
  onChange,
  count,
  collapsed,
  onToggleCollapse,
  onLoad,
  onCheck,
  checking,
  onClear,
  playing,
  onTogglePlay,
  muted,
  onToggleMute,
}) {
  const hasPlayers = count > 0
  const hasLinks = settings.urls.trim() !== ''

  const set = (key) => (e) =>
    onChange({ [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  return (
    <header className={`control-panel${collapsed ? ' is-collapsed' : ''}`}>
      <div className="control-panel__top">
        <h1 className="logo">
          Multi<span>U2be</span>
        </h1>
        <span className="control-panel__count">{count} khung</span>
        <div className="control-panel__spacer" />
        <div className="control-panel__actions">
          <button onClick={onTogglePlay} disabled={!hasPlayers}>
            {playing ? '⏸ Dừng' : '▶ Phát'}
            <span className="hide-mobile"> tất cả</span>
          </button>
          <button onClick={onToggleMute} disabled={!hasPlayers}>{muted ? '🔊 Bật tiếng' : '🔇 Tắt tiếng'}</button>
        </div>
        <button className="control-panel__collapse" onClick={onToggleCollapse}>
          {collapsed ? '▼ Mở rộng' : '▲ Thu gọn'}
        </button>
      </div>

      {!collapsed && (
        <div className="control-panel__body">
          <textarea
            value={settings.urls}
            onChange={set('urls')}
            placeholder={PLACEHOLDER}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && hasLinks) onLoad()
            }}
          />

          <div className="control-panel__opts">
            <div className="row">
              <label>
                Lặp mỗi link{' '}
                <input type="number" min="1" max="50" value={settings.repeat} onChange={set('repeat')} /> lần
              </label>
            </div>
            <div className="row">
              <label>
                Số cột{' '}
                <select value={settings.cols} onChange={set('cols')}>
                  {COLUMN_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c === 'auto' ? 'Tự động' : c}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="row">
              <label>
                <input type="checkbox" checked={settings.autoplay} onChange={set('autoplay')} /> Tự phát
              </label>
              <label>
                <input type="checkbox" checked={settings.muted} onChange={set('muted')} /> Tắt tiếng khi mở
              </label>
              <label>
                <input type="checkbox" checked={settings.loop} onChange={set('loop')} /> Lặp video
              </label>
            </div>
            <div className="row row--buttons">
              <button className="btn-primary" onClick={onLoad} disabled={!hasLinks}>
                Mở khung hình
              </button>
              <button onClick={onCheck} disabled={!hasLinks || checking}>
                {checking ? 'Đang kiểm tra…' : '✓ Kiểm tra link'}
              </button>
              <button onClick={onClear} disabled={!hasLinks && !hasPlayers}>
                Xoá hết
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
