import { useRef, useState } from 'react'
import ControlPanel from './components/ControlPanel'
import LinkChecker from './components/LinkChecker'
import PlayerGrid from './components/PlayerGrid'
import { useLocalStorage } from './hooks/useLocalStorage'
import { checkLink, embedUrl, parseLines, parseYoutube, sendCommand } from './lib/youtube'

const DEFAULT_SETTINGS = {
  urls: '',
  repeat: 1,
  cols: 'auto',
  autoplay: true,
  muted: true,
  loop: false,
}

let nextKey = 1

export default function App() {
  const [settings, setSettings] = useLocalStorage('multiu2be.settings', DEFAULT_SETTINGS)
  const [players, setPlayers] = useState([])
  const [collapsed, setCollapsed] = useState(false)
  const [checkResults, setCheckResults] = useState(null)
  const [checking, setChecking] = useState(false)
  const [muted, setMuted] = useState(settings.muted)
  const [playing, setPlaying] = useState(false)
  const gridRef = useRef(null)

  const updateSettings = (patch) => setSettings((s) => ({ ...s, ...patch }))

  const readItems = () => {
    const repeat = Math.max(1, Math.min(50, Number(settings.repeat) || 1))
    const { items, invalid } = parseLines(settings.urls, repeat)
    if (invalid.length) alert('Không nhận ra các link sau:\n' + invalid.join('\n'))
    return items
  }

  const handleLoad = () => {
    const items = readItems()
    if (!items.length) return
    setPlayers(
      items.map((video) => ({
        key: nextKey++,
        video,
        src: embedUrl(video, settings),
      })),
    )
    setMuted(settings.muted)
    setPlaying(settings.autoplay)
  }

  // Kiểm tra từng link qua oEmbed, tối đa 5 yêu cầu cùng lúc
  const handleCheck = async () => {
    const rows = settings.urls
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => ({ line, video: parseYoutube(line) }))
    if (!rows.length) return

    const results = rows.map((r) =>
      r.video ? { ...r, result: null } : { ...r, video: {}, result: { ok: false, message: 'Không phải link YouTube' } },
    )
    setCheckResults(results)
    setChecking(true)

    const queue = results.map((r, i) => i).filter((i) => !results[i].result)
    const worker = async () => {
      while (queue.length) {
        const i = queue.shift()
        const result = await checkLink(results[i].video)
        setCheckResults((prev) => prev && prev.map((r, j) => (j === i ? { ...r, result } : r)))
      }
    }
    await Promise.all(Array.from({ length: 5 }, worker))
    setChecking(false)
  }

  const handleCommand = (func) => {
    gridRef.current?.querySelectorAll('iframe').forEach((f) => sendCommand(f, func))
  }

  const handleTogglePlay = () => {
    handleCommand(playing ? 'pauseVideo' : 'playVideo')
    setPlaying(!playing)
  }

  const handleToggleMute = () => {
    handleCommand(muted ? 'unMute' : 'mute')
    setMuted(!muted)
  }

  // Xoá hết: link, khung hình và kết quả kiểm tra
  const handleClear = () => {
    updateSettings({ urls: '' })
    setPlayers([])
    setPlaying(false)
    setCheckResults(null)
  }

  const handleRemove = (key) => setPlayers((ps) => ps.filter((p) => p.key !== key))

  return (
    <>
      <ControlPanel
        settings={settings}
        onChange={updateSettings}
        count={players.length}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        onLoad={handleLoad}
        onCheck={handleCheck}
        checking={checking}
        onClear={handleClear}
        playing={playing}
        onTogglePlay={handleTogglePlay}
        muted={muted}
        onToggleMute={handleToggleMute}
      />
      {checkResults && (
        <LinkChecker results={checkResults} checking={checking} onClose={() => setCheckResults(null)} />
      )}
      <PlayerGrid ref={gridRef} players={players} cols={settings.cols} onRemove={handleRemove} />
    </>
  )
}
