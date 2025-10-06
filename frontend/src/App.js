import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import Fornecedores from './pages/Fornecedores';
import Produtos from './pages/Produtos';
import Associacoes from './pages/Associacoes';
import './styles/global.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <Navigation />
        
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/fornecedores" element={<Fornecedores />} />
            <Route path="/produtos" element={<Produtos />} />
            <Route path="/associacoes" element={<Associacoes />} />
          </Routes>
        </main>

        <footer style={{ 
          marginTop: '3rem', 
          padding: '2rem 0', 
          backgroundColor: '#333', 
          color: 'white',
          textAlign: 'center'
        }}>
          <div className="container">
            <p style={{ margin: 0 }}>
              📦 Sistema de Controle de Estoque - Projeto Integrador Full Stack
            </p>
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem', opacity: 0.7 }}>
              Desenvolvido com React.js e Node.js
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
