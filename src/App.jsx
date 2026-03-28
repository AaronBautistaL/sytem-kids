import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Component } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Teachers from './pages/Teachers';
import Groups from './pages/Groups';
import GroupDetail from './pages/GroupDetail';
import Ofrendas from './pages/Ofrendas';

class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, fontFamily: 'monospace', background: '#1e1b4b', color: '#f87171', minHeight: '100vh' }}>
          <h2 style={{ color: '#fca5a5', marginBottom: 16 }}>💥 Error en la app:</h2>
          <pre style={{ whiteSpace: 'pre-wrap', background: '#312e81', padding: 16, borderRadius: 8 }}>
            {this.state.error.message}
            {'\n\n'}
            {this.state.error.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="maestros" element={<Teachers />} />
            <Route path="grupos" element={<Groups />} />
            <Route path="grupos/:id" element={<GroupDetail />} />
            <Route path="ofrendas" element={<Ofrendas />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
