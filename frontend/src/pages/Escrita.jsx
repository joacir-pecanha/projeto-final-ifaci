import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import './Escrita.css'

const API_URL = 'http://localhost:8080'

function Escrita() {
  const [trava, setTrava] = useState(false)
  const [velocidade, setVelocidade] = useState(0)
  const [toast, setToast] = useState(null)
  const [loadingTrava, setLoadingTrava] = useState(false)
  const [loadingVelocidade, setLoadingVelocidade] = useState(false)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const fetchStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/control/status`)
      const data = await response.json()
      setTrava(data.trava)
      setVelocidade(data.velocidade)
    } catch (err) {
      console.error('Erro ao buscar status:', err)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [])

  const handleTrava = async (newState) => {
    setLoadingTrava(true)
    try {
      const response = await fetch(`${API_URL}/control/trava`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: newState })
      })

      const data = await response.json()

      if (response.ok) {
        setTrava(newState)
        showToast(data.message, 'success')
      } else {
        showToast(data.message || 'Erro ao controlar trava', 'error')
      }
    } catch (err) {
      showToast('Erro de conexão com a API', 'error')
    } finally {
      setLoadingTrava(false)
    }
  }

  const handleVelocidade = async () => {
    setLoadingVelocidade(true)
    try {
      const response = await fetch(`${API_URL}/control/velocidade`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ valor: velocidade })
      })

      const data = await response.json()

      if (response.ok) {
        showToast(data.message, 'success')
      } else {
        showToast(data.message || 'Erro ao enviar velocidade', 'error')
      }
    } catch (err) {
      showToast('Erro de conexão com a API', 'error')
    } finally {
      setLoadingVelocidade(false)
    }
  }

  return (
    <div className="app-layout">
      <div className="bg-animated" />
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Escrita de Sinais</h1>
          <p>Envie sinais digitais e analógicos para o dispositivo ESP32</p>
        </div>

        <div className="control-grid">
          {/* Sinal Digital - Trava */}
          <div className="control-card glass-card animate-fade-in-up" style={{ animationDelay: '50ms' }}>
            <div className="control-card-header">
              <div className="control-icon digital-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <div>
                <h2>Controle da Trava</h2>
                <span className="control-type-badge digital">Sinal Digital</span>
              </div>
            </div>

            <div className="control-card-body">
              <p className="control-description">
                Envie um sinal digital para liberar ou bloquear a trava de segurança do dispositivo.
              </p>

              <div className="trava-control">
                <div className="trava-status">
                  <span className={`trava-indicator ${trava ? 'unlocked' : 'locked'}`}>
                    {trava ? (
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                      </svg>
                    ) : (
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    )}
                  </span>
                  <span className={`trava-label ${trava ? 'text-success' : 'text-danger'}`}>
                    {trava ? 'LIBERADA' : 'BLOQUEADA'}
                  </span>
                </div>

                <div className="trava-actions">
                  <button
                    className={`btn ${trava ? 'btn-danger' : 'btn-success'} btn-full`}
                    onClick={() => handleTrava(!trava)}
                    disabled={loadingTrava}
                  >
                    {loadingTrava ? (
                      <span className="btn-spinner" />
                    ) : trava ? (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Bloquear Trava
                      </>
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                        </svg>
                        Liberar Trava
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="signal-info">
                <div className="signal-row">
                  <span className="signal-label">Tipo de Sinal</span>
                  <span className="signal-value">Digital (0 / 1)</span>
                </div>
                <div className="signal-row">
                  <span className="signal-label">Estado Atual</span>
                  <span className="signal-value">{trava ? '1 (HIGH)' : '0 (LOW)'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sinal Analógico - Velocidade */}
          <div className="control-card glass-card animate-fade-in-up" style={{ animationDelay: '150ms' }}>
            <div className="control-card-header">
              <div className="control-icon analog-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              </div>
              <div>
                <h2>Proporção de Velocidade</h2>
                <span className="control-type-badge analog">Sinal Analógico</span>
              </div>
            </div>

            <div className="control-card-body">
              <p className="control-description">
                Ajuste a proporção de velocidade do dispositivo enviando um sinal analógico de 0% a 100%.
              </p>

              <div className="velocidade-control">
                <div className="velocidade-display">
                  <span className="velocidade-number">{velocidade}</span>
                  <span className="velocidade-unit">%</span>
                </div>

                <div className="slider-container">
                  <div className="slider-labels">
                    <span>0%</span>
                    <span>25%</span>
                    <span>50%</span>
                    <span>75%</span>
                    <span>100%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={velocidade}
                    onChange={(e) => setVelocidade(Number(e.target.value))}
                    className="range-slider"
                    style={{
                      background: `linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-secondary) ${velocidade}%, rgba(255,255,255,0.1) ${velocidade}%)`
                    }}
                  />
                </div>

                <div className="velocidade-presets">
                  {[0, 25, 50, 75, 100].map((val) => (
                    <button
                      key={val}
                      className={`preset-btn ${velocidade === val ? 'active' : ''}`}
                      onClick={() => setVelocidade(val)}
                    >
                      {val}%
                    </button>
                  ))}
                </div>

                <button
                  className="btn btn-primary btn-full"
                  onClick={handleVelocidade}
                  disabled={loadingVelocidade}
                >
                  {loadingVelocidade ? (
                    <span className="btn-spinner" />
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                      Enviar Velocidade
                    </>
                  )}
                </button>
              </div>

              <div className="signal-info">
                <div className="signal-row">
                  <span className="signal-label">Tipo de Sinal</span>
                  <span className="signal-value">Analógico (0 – 100)</span>
                </div>
                <div className="signal-row">
                  <span className="signal-label">Valor Atual</span>
                  <span className="signal-value">{velocidade}% ({Math.round(velocidade * 2.55)}/255)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Toast notification */}
        {toast && (
          <div className={`toast toast-${toast.type}`}>
            {toast.type === 'success' ? '✅' : '❌'} {toast.message}
          </div>
        )}
      </main>
    </div>
  )
}

export default Escrita
