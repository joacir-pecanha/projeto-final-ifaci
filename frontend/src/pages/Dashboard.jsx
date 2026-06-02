import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import SensorCard from '../components/SensorCard'
import './Dashboard.css'

const API_URL = 'http://localhost:8080'

function Dashboard() {
  const [sensorData, setSensorData] = useState(null)
  const [controlStatus, setControlStatus] = useState({ trava: false, velocidade: 0 })
  const [lastUpdate, setLastUpdate] = useState(null)

  const fetchData = async () => {
    try {
      const [iotRes, controlRes] = await Promise.all([
        fetch(`${API_URL}/iot`),
        fetch(`${API_URL}/control/status`)
      ])

      const iotData = await iotRes.json()
      const controlData = await controlRes.json()

      if (iotData.length > 0) {
        setSensorData(iotData[iotData.length - 1])
      }
      setControlStatus(controlData)
      setLastUpdate(new Date().toLocaleTimeString('pt-BR'))
    } catch (err) {
      console.error('Erro ao buscar dados:', err)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="app-layout">
      <div className="bg-animated" />
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>
            Monitoramento em tempo real dos sensores ESP32
            {lastUpdate && (
              <span className="last-update">
                Última atualização: {lastUpdate}
              </span>
            )}
          </p>
        </div>

        <div className="sensor-grid">
          <SensorCard
            title="Temperatura"
            value={sensorData?.temperatura ?? '--'}
            unit="°C"
            type="number"
            icon="🌡️"
            delay={50}
          />

          <SensorCard
            title="Status ESP32"
            status={sensorData?.status_esp ?? false}
            type="status"
            icon="📡"
            delay={100}
          />

          <SensorCard
            title="Velocidade"
            value={sensorData?.velocidade ?? controlStatus.velocidade ?? 0}
            unit="%"
            type="gauge"
            icon="⚡"
            delay={150}
          />

          <SensorCard
            title="Status da Trava"
            status={sensorData?.trava_seguranca ?? controlStatus.trava}
            type="trava"
            icon="🔒"
            delay={200}
          />

          <SensorCard
            title="Pressão"
            value={sensorData?.pressao ?? '--'}
            unit="hPa"
            type="number"
            icon="🔵"
            delay={250}
          />
        </div>

        {sensorData && (
          <div className="dashboard-extra animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <div className="glass-card extra-card">
              <h3>Dados Adicionais</h3>
              <div className="extra-grid">
                <div className="extra-item">
                  <span className="extra-label">Umidade</span>
                  <span className="extra-value">{sensorData.umidade ?? '--'}<small>%</small></span>
                </div>
                <div className="extra-item">
                  <span className="extra-label">Sensor de Presença</span>
                  <span className={`extra-value ${sensorData.sensor_presenca ? 'text-success' : 'text-muted'}`}>
                    {sensorData.sensor_presenca ? 'Detectado' : 'Não detectado'}
                  </span>
                </div>
                <div className="extra-item">
                  <span className="extra-label">ID da Leitura</span>
                  <span className="extra-value">#{sensorData.id}</span>
                </div>
                <div className="extra-item">
                  <span className="extra-label">Timestamp</span>
                  <span className="extra-value extra-value-sm">
                    {sensorData.timestamp
                      ? new Date(sensorData.timestamp).toLocaleString('pt-BR')
                      : '--'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {!sensorData && (
          <div className="empty-state animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <div className="empty-icon">📊</div>
            <h3>Aguardando dados</h3>
            <p>Nenhum dado de sensor foi recebido ainda. Envie dados através da rota <code>POST /newData</code> da API.</p>
          </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard
