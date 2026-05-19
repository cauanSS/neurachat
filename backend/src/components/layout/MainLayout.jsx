import React from 'react'

export default function MainLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh', padding: '20px' }}>
      {children}
    </div>
  )
}