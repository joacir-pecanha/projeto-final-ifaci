import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import './Leitura.css'

const API_URL = 'http://localhost:8080'

function Leitura() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(true)

  const fetchData = async () => {
    try {
      const response = await fetch(`${API_URL}/iot`)
      const result = await response.json()
      setData(result)
    } catch (err) {
      console.error('Erro ao buscar dados:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()

    let interval
    if (autoRefresh) {
      interval = setInterval(fetchData, 5000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [autoRefresh])

  return (
    <div className="app-layout">
      <div className="bg-animated" />
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div className="page-header-row">
            <div>
              <h1>Leitura de Dados</h1>
              <p>Histórico completo dos dados recebidos dos sensores</p>
            </div>
            <div className="header-actions">
              <label className="auto-refresh-toggle">
                <span>Auto-refresh</span>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                  />
                  <span className="toggle-slider" />
                </label>
              </label>
              <button className="btn btn-ghost" onClick={fetchData}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 4 23 10 17 10" />
                  <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                </svg>
                Atualizar
              </button>
            </div>
          </div>
        </div>

        <div className="data-stats animate-fade-in-up">
          <div className="stat-card glass-card">
            <span className="stat-number">{data.length}</span>
            <span className="stat-label">Total de Leituras</span>
          </div>
          <div className="stat-card glass-card">
            <span className="stat-number">
              {data.length > 0 ? data[data.length - 1]?.temperatura ?? '--' : '--'}
            </span>
            <span className="stat-label">Última Temperatura</span>
          </div>
          <div className="stat-card glass-card">
            <span className="stat-number">
              {data.length > 0 ? data[data.length - 1]?.pressao ?? '--' : '--'}
            </span>
            <span className="stat-label">Última Pressão</span>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner" />
            <p>Carregando dados...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="empty-state animate-fade-in-up">
            <div className="empty-icon">📋</div>
            <h3>Nenhum dado encontrado</h3>
            <p>Os dados aparecerão aqui quando forem enviados pelo dispositivo ESP32.</p>
          </div>
        ) : (
          <div className="data-table-wrapper animate-fade-in-up" style={{ animationDelay: '150ms' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Temperatura</th>
                  <th>Pressão</th>
                  <th>Umidade</th>
                  <th>Presença</th>
                  <th>Trava</th>
                  <th>Velocidade</th>
                  <th>ESP32</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {[...data].reverse().map((item, index) => (
                  <tr key={item.id} className="animate-fade-in" style={{ animationDelay: `${index * 30}ms` }}>
                    <td><span className="id-badge">#{item.id}</span></td>
                    <td>{item.temperatura ?? '--'} °C</td>
                    <td>{item.pressao ?? '--'} hPa</td>
                    <td>{item.umidade ?? '--'}%</td>
                    <td>
                      <span className={`badge ${item.sensor_presenca ? 'badge-success' : 'badge-danger'}`}>
                        {item.sensor_presenca ? 'Sim' : 'Não'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${item.trava_seguranca ? 'badge-success' : 'badge-danger'}`}>
                        {item.trava_seguranca ? 'Liberada' : 'Bloqueada'}
                      </span>
                    </td>
                    <td>{item.velocidade ?? 0}%</td>
                    <td>
                      <span className={`badge ${item.status_esp ? 'badge-success' : 'badge-danger'}`}>
                        {item.status_esp ? 'On' : 'Off'}
                      </span>
                    </td>
                    <td className="timestamp-cell">
                      {item.timestamp
                        ? new Date(item.timestamp).toLocaleString('pt-BR')
                        : '--'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}

export default Leitura
