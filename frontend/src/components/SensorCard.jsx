import './SensorCard.css'

function SensorCard({ title, value, unit, icon, type, status, className = '', delay = 0 }) {
  const getStatusColor = () => {
    if (type === 'status') {
      return status ? 'sensor-online' : 'sensor-offline'
    }
    if (type === 'trava') {
      return status ? 'sensor-online' : 'sensor-offline'
    }
    return ''
  }

  const renderValue = () => {
    if (type === 'status') {
      return (
        <div className={`status-display ${status ? 'online' : 'offline'}`}>
          <span className="status-dot" />
          <span>{status ? 'Ligado' : 'Desligado'}</span>
        </div>
      )
    }
    if (type === 'trava') {
      return (
        <div className={`status-display ${status ? 'online' : 'offline'}`}>
          <span className="status-dot" />
          <span>{status ? 'Liberada' : 'Bloqueada'}</span>
        </div>
      )
    }
    if (type === 'gauge') {
      const percentage = Math.min(100, Math.max(0, Number(value) || 0))
      return (
        <div className="gauge-container">
          <div className="gauge-bar">
            <div
              className="gauge-fill"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <span className="gauge-value">{value}<span className="gauge-unit">{unit}</span></span>
        </div>
      )
    }
    return (
      <div className="sensor-value-display">
        <span className="sensor-number">{value ?? '--'}</span>
        <span className="sensor-unit">{unit}</span>
      </div>
    )
  }

  return (
    <div
      className={`sensor-card glass-card ${getStatusColor()} ${className} animate-fade-in-up`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="sensor-card-header">
        <span className="sensor-icon">{icon}</span>
        <span className="sensor-title">{title}</span>
      </div>
      <div className="sensor-card-body">
        {renderValue()}
      </div>
    </div>
  )
}

export default SensorCard
