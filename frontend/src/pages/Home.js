import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const features = [
    {
      icon: '🏢',
      title: 'Cadastro de Fornecedores',
      description: 'Gerencie informações completas dos seus fornecedores com validação de CNPJ e dados de contato.',
      link: '/fornecedores',
      color: '#667eea'
    },
    {
      icon: '📦',
      title: 'Cadastro de Produtos',
      description: 'Mantenha controle total do seu estoque com informações detalhadas dos produtos.',
      link: '/produtos',
      color: '#f093fb'
    },
    {
      icon: '🔗',
      title: 'Associações',
      description: 'Conecte fornecedores aos produtos para um controle completo da cadeia de suprimentos.',
      link: '/associacoes',
      color: '#4facfe'
    }
  ];

  const stats = [
    { label: 'Fornecedores Ativos', value: '---', icon: '🏢' },
    { label: 'Produtos Cadastrados', value: '---', icon: '📦' },
    { label: 'Associações Ativas', value: '---', icon: '🔗' },
  ];

  // Produtos de exemplo para o carousel
  const carouselProducts = [
    {
      id: 1,
      name: 'Notebook Dell Inspiron',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&h=400&fit=crop',
      category: 'Eletrônicos',
      price: 'R$ 2.499,00'
    },
    {
      id: 2,
      name: 'Smartphone Samsung Galaxy',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=400&fit=crop',
      category: 'Eletrônicos', 
      price: 'R$ 1.299,00'
    },
    {
      id: 3,
      name: 'Mesa de Escritório',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=400&fit=crop',
      category: 'Móveis',
      price: 'R$ 599,00'
    },
    {
      id: 4,
      name: 'Headset Gamer',
      image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&h=400&fit=crop',
      category: 'Acessórios',
      price: 'R$ 249,00'
    },
    {
      id: 5,
      name: 'Monitor LED 24"',
      image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&h=400&fit=crop',
      category: 'Eletrônicos',
      price: 'R$ 899,00'
    }
  ];

  // Auto-play do carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselProducts.length);
    }, 4000); // Troca a cada 4 segundos

    return () => clearInterval(interval);
  }, [carouselProducts.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % carouselProducts.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + carouselProducts.length) % carouselProducts.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  return (
    <div className="container">
      {/* Bem-vindo */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">👋 Bem-vindo !</h2>
        </div>
        <p style={{ fontSize: '1.1rem', color: '#666', lineHeight: '1.6' }}>
          Uma ferramenta completa para gerenciar fornecedores, produtos e suas associações. 
          Mantenha seu estoque organizado e otimize seus processos de compra.
        </p>
      </div>

      {/* Carousel de Produtos */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">🛍️ Produtos em Destaque</h2>
        </div>
        
        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '12px' }}>
          {/* Container do Carousel */}
          <div 
            style={{
              display: 'flex',
              transform: `translateX(-${currentSlide * 100}%)`,
              transition: 'transform 0.5s ease-in-out',
              width: `${carouselProducts.length * 100}%`
            }}
          >
            {carouselProducts.map((product, index) => (
              <div
                key={product.id}
                style={{
                  width: `${100 / carouselProducts.length}%`,
                  flexShrink: 0,
                  position: 'relative'
                }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  style={{
                    width: '100%',
                    height: '300px',
                    objectFit: 'cover',
                    display: 'block'
                  }}
                />
                {/* Overlay com informações do produto */}
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                  color: 'white',
                  padding: '2rem 1.5rem 1.5rem',
                  textAlign: 'center'
                }}>
                  <h3 style={{ marginBottom: '0.5rem', fontSize: '1.5rem' }}>
                    {product.name}
                  </h3>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', alignItems: 'center' }}>
                    <span style={{
                      backgroundColor: 'rgba(102, 126, 234, 0.9)',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.85rem'
                    }}>
                      {product.category}
                    </span>
                    <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                      {product.price}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Botões de navegação */}
          <button
            onClick={prevSlide}
            style={{
              position: 'absolute',
              left: '15px',
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'rgba(0,0,0,0.5)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '50px',
              height: '50px',
              fontSize: '1.5rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.3s ease',
              zIndex: 10
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(0,0,0,0.7)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(0,0,0,0.5)'}
          >
            ‹
          </button>

          <button
            onClick={nextSlide}
            style={{
              position: 'absolute',
              right: '15px',
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'rgba(0,0,0,0.5)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: '50px',
              height: '50px',
              fontSize: '1.5rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.3s ease',
              zIndex: 10
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(0,0,0,0.7)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(0,0,0,0.5)'}
          >
            ›
          </button>

          {/* Indicadores */}
          <div style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '8px',
            zIndex: 10
          }}>
            {carouselProducts.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: currentSlide === index ? 'white' : 'rgba(255,255,255,0.5)',
                  cursor: 'pointer',
                  transition: 'background-color 0.3s ease'
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        {stats.map((stat, index) => (
          <div key={index} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{stat.icon}</div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.25rem', color: '#667eea' }}>
              {stat.value}
            </h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Funcionalidades */}
      <div className="grid">
        {features.map((feature, index) => (
          <div key={index} className="card">
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{ 
                fontSize: '3rem', 
                marginBottom: '1rem',
                background: `linear-gradient(135deg, ${feature.color}20, ${feature.color}10)`,
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto'
              }}>
                {feature.icon}
              </div>
              <h3 style={{ marginBottom: '1rem', color: feature.color }}>
                {feature.title}
              </h3>
              <p style={{ color: '#666', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                {feature.description}
              </p>
              <Link 
                to={feature.link} 
                className="btn btn-primary"
                style={{ backgroundColor: feature.color, borderColor: feature.color }}
              >
                Acessar
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Instruções */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">🚀 Como Começar</h2>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
          <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ 
                backgroundColor: '#667eea', 
                color: 'white', 
                borderRadius: '50%', 
                width: '24px', 
                height: '24px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '0.8rem',
                fontWeight: 'bold',
                marginRight: '0.5rem'
              }}>1</span>
              <h4>Cadastre Fornecedores</h4>
            </div>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Comece cadastrando os fornecedores com todas as informações necessárias.
            </p>
          </div>
          
          <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ 
                backgroundColor: '#f093fb', 
                color: 'white', 
                borderRadius: '50%', 
                width: '24px', 
                height: '24px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '0.8rem',
                fontWeight: 'bold',
                marginRight: '0.5rem'
              }}>2</span>
              <h4>Adicione Produtos</h4>
            </div>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Cadastre seus produtos com informações detalhadas e imagens.
            </p>
          </div>
          
          <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ 
                backgroundColor: '#4facfe', 
                color: 'white', 
                borderRadius: '50%', 
                width: '24px', 
                height: '24px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '0.8rem',
                fontWeight: 'bold',
                marginRight: '0.5rem'
              }}>3</span>
              <h4>Faça Associações</h4>
            </div>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Conecte fornecedores aos produtos para um controle completo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
