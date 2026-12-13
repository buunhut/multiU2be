import { watchUrl } from '../lib/youtube'
import './LinkChecker.scss'

/** Bảng kết quả kiểm tra link */
export default function LinkChecker({ results, checking, onClose }) {
  const done = results.filter((r) => r.result).length
  const ok = results.filter((r) => r.result?.ok).length
  const bad = done - ok

  return (
    <section className="link-checker">
      <div className="link-checker__head">
        <strong>Kết quả kiểm tra</strong>
        <span className="link-checker__summary">
          {checking ? `Đang kiểm tra ${done}/${results.length}…` : `${results.length} link`}
          {' · '}
          <span className="is-ok">{ok} hoạt động</span>
          {' · '}
          <span className="is-bad">{bad} lỗi</span>
        </span>
        <div className="link-checker__spacer" />
        <button onClick={onClose}>Đóng</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Trạng thái</th>
            <th>Tiêu đề</th>
            <th>Kênh</th>
            <th>Link</th>
          </tr>
        </thead>
        <tbody>
          {results.map(({ video, line, result }, i) => (
            <tr key={i} className={result ? (result.ok ? 'is-ok' : 'is-bad') : ''}>
              <td>{i + 1}</td>
              <td className="status">{result ? `${result.ok ? '✓' : '✕'} ${result.message}` : '…'}</td>
              <td className={result?.title ? '' : 'empty'}>{result?.title || '—'}</td>
              <td className={result?.author ? '' : 'empty'}>{result?.author || '—'}</td>
              <td className="link">
                <a href={watchUrl(video)} target="_blank" rel="noreferrer">
                  {line}
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
