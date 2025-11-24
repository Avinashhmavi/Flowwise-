import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('http://localhost:8000/')
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch((err) => console.error(err))
  }, [])

  return (
    <>
      <h1>Flowise React + FastAPI</h1>
      <div className="card">
        <p>Backend says: {message}</p>
      </div>
    </>
  )
}

export default App
