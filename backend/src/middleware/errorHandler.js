export function notFoundHandler(_request, response) {
  response.status(404).json({ error: 'API route not found.' })
}

export function errorHandler(error, _request, response, _next) {
  console.error(error)
  if (response.headersSent) return

  if (error.status) {
    response.status(error.status).json({ error: error.message })
    return
  }

  if (error.number === 2627 || error.number === 2601) {
    response.status(409).json({ error: 'An employee with this EPF or NIC number already exists.' })
    return
  }

  if (error.number === 547) {
    response.status(400).json({ error: 'The employee data references an unknown department, station, rank, or course.' })
    return
  }

  if (error.code === 'ESOCKET' || error.message?.includes('Failed to connect') || error.name === 'ConnectionError') {
    response.status(503).json({
      error: 'Cannot connect to SQL Server database on localhost:1433. Please ensure the SQL Server service is running in Windows Services or SSMS.'
    })
    return
  }

  response.status(500).json({ error: 'An unexpected server error occurred.' })
}
