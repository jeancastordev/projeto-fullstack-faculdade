import React, { useState, useEffect } from 'react';
import ProdutoService from '../services/ProdutoService';
import FornecedorService from '../services/FornecedorService';
import Loading from '../components/Loading';
import Message from '../components/Message';

const Associacoes = () => {
  const [produtos, setProdutos] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [fornecedoresDoProduto, setFornecedoresDoProduto] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAssociacao, setLoadingAssociacao] = useState(false);
  const [message, setMessage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [fornecedorParaAssociar, setFornecedorParaAssociar] = useState('');

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const [produtosResponse, fornecedoresResponse] = await Promise.all([
        ProdutoService.listarTodos(),
        FornecedorService.listarTodos()
      ]);
      
      setProdutos(produtosResponse.dados);
      setFornecedores(fornecedoresResponse.dados);
    } catch (error) {
      setMessage({
        tipo: 'error',
        texto: 'Erro ao carregar dados: ' + (error.mensagem || 'Erro desconhecido')
      });
    } finally {
      setLoading(false);
    }
  };

  const selecionarProduto = async (produto) => {
    try {
      setLoadingAssociacao(true);
      setProdutoSelecionado(produto);
      
      const response = await ProdutoService.buscarFornecedores(produto.id);
      setFornecedoresDoProduto(response.dados.fornecedores);
    } catch (error) {
      setMessage({
        tipo: 'error',
        texto: 'Erro ao carregar fornecedores do produto: ' + (error.mensagem || 'Erro desconhecido')
      });
      setFornecedoresDoProduto([]);
    } finally {
      setLoadingAssociacao(false);
    }
  };

  const associarFornecedor = async () => {
    if (!fornecedorParaAssociar || !produtoSelecionado) {
      setMessage({
        tipo: 'warning',
        texto: 'Selecione um fornecedor para associar'
      });
      return;
    }

    try {
      await ProdutoService.associarFornecedor(produtoSelecionado.id, parseInt(fornecedorParaAssociar));
      
      setMessage({
        tipo: 'success',
        texto: 'Fornecedor associado com sucesso ao produto!'
      });

      // Recarregar fornecedores do produto
      await selecionarProduto(produtoSelecionado);
      
      // Fechar modal e limpar seleção
      setShowModal(false);
      setFornecedorParaAssociar('');
    } catch (error) {
      setMessage({
        tipo: 'error',
        texto: error.mensagem || 'Erro ao associar fornecedor'
      });
    }
  };

  const desassociarFornecedor = async (fornecedorId) => {
    if (!window.confirm('Tem certeza que deseja desassociar este fornecedor do produto?')) {
      return;
    }

    try {
      await ProdutoService.desassociarFornecedor(produtoSelecionado.id, fornecedorId);
      
      setMessage({
        tipo: 'success',
        texto: 'Fornecedor desassociado com sucesso!'
      });

      // Recarregar fornecedores do produto
      await selecionarProduto(produtoSelecionado);
    } catch (error) {
      setMessage({
        tipo: 'error',
        texto: error.mensagem || 'Erro ao desassociar fornecedor'
      });
    }
  };

  const obterFornecedoresDisponiveis = () => {
    const idsAssociados = fornecedoresDoProduto.map(f => f.id);
    return fornecedores.filter(f => !idsAssociados.includes(f.id));
  };

  if (loading) {
    return <Loading message="Carregando dados..." />;
  }

  if (produtos.length === 0 || fornecedores.length === 0) {
    return (
      <div className="container">
        <div className="card">
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚫</div>
            <h2 style={{ color: '#666', marginBottom: '1rem' }}>
              Dados Necessários Não Encontrados
            </h2>
            <p style={{ color: '#999', marginBottom: '2rem', fontSize: '1.1rem' }}>
              Para gerenciar associações, é necessário ter pelo menos um fornecedor e um produto cadastrados.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {fornecedores.length === 0 && (
                <a href="/fornecedores" className="btn btn-primary">
                  🏢 Cadastrar Fornecedores
                </a>
              )}
              {produtos.length === 0 && (
                <a href="/produtos" className="btn btn-primary">
                  📦 Cadastrar Produtos
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {message && (
        <Message tipo={message.tipo} onClose={() => setMessage(null)}>
          {message.texto}
        </Message>
      )}

      {/* Modal para associar fornecedor */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">🔗 Associar Fornecedor</h3>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowModal(false);
                  setFornecedorParaAssociar('');
                }}
              >
                ×
              </button>
            </div>
            
            {produtoSelecionado && (
              <div>
                <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                  <h4 style={{ marginBottom: '0.5rem' }}>Produto: {produtoSelecionado.nomeProduto}</h4>
                  <p style={{ color: '#666', marginBottom: 0 }}>{produtoSelecionado.descricao}</p>
                </div>

                <div className="form-group">
                  <label className="form-label">Selecionar Fornecedor:</label>
                  <select
                    value={fornecedorParaAssociar}
                    onChange={(e) => setFornecedorParaAssociar(e.target.value)}
                    className="form-select"
                  >
                    <option value="">Selecione um fornecedor</option>
                    {obterFornecedoresDisponiveis().map(fornecedor => (
                      <option key={fornecedor.id} value={fornecedor.id}>
                        {fornecedor.nomeEmpresa} - {fornecedor.cnpj}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="btn-group">
                  <button 
                    onClick={associarFornecedor}
                    className="btn btn-success"
                    disabled={!fornecedorParaAssociar}
                  >
                    ✅ Associar Fornecedor
                  </button>
                  <button 
                    onClick={() => {
                      setShowModal(false);
                      setFornecedorParaAssociar('');
                    }}
                    className="btn btn-secondary"
                  >
                    ❌ Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">🔗 Associação de Fornecedor a Produto</h2>
          <p style={{ color: '#666', margin: 0 }}>
            Gerencie as associações entre fornecedores e produtos
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: produtoSelecionado ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
        {/* Lista de Produtos */}
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>📦 Selecionar Produto ({produtos.length})</h3>
          
          {produtos.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📦</div>
              <p style={{ color: '#666' }}>Nenhum produto cadastrado</p>
            </div>
          ) : (
            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
              {produtos.map(produto => (
                <div
                  key={produto.id}
                  onClick={() => selecionarProduto(produto)}
                  style={{
                    padding: '1rem',
                    border: '2px solid',
                    borderColor: produtoSelecionado && produtoSelecionado.id === produto.id ? '#667eea' : '#e0e0e0',
                    borderRadius: '8px',
                    marginBottom: '0.5rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    backgroundColor: produtoSelecionado && produtoSelecionado.id === produto.id ? '#f0f4ff' : 'white'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {produto.imagemProduto && (
                      <img
                        src={ProdutoService.obterUrlImagem(produto.imagemProduto)}
                        alt={produto.nomeProduto}
                        style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }}
                      />
                    )}
                    <div style={{ flex: 1 }}>
                      <h4 style={{ marginBottom: '0.25rem', color: '#333' }}>
                        {produto.nomeProduto}
                      </h4>
                      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.25rem' }}>
                        <span className="badge badge-primary">{produto.categoria}</span>
                      </div>
                      <p style={{ color: '#666', fontSize: '0.85rem', margin: 0 }}>
                        {produto.descricao}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detalhes do Produto Selecionado */}
        {produtoSelecionado && (
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">🔗 Fornecedores Associados</h3>
              <button
                onClick={() => setShowModal(true)}
                className="btn btn-success"
                disabled={obterFornecedoresDisponiveis().length === 0}
              >
                ➕ Associar Fornecedor
              </button>
            </div>

            {/* Informações do Produto */}
            <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                {produtoSelecionado.imagemProduto && (
                  <img
                    src={ProdutoService.obterUrlImagem(produtoSelecionado.imagemProduto)}
                    alt={produtoSelecionado.nomeProduto}
                    className="image-thumbnail"
                  />
                )}
                <div>
                  <h4 style={{ marginBottom: '0.25rem' }}>{produtoSelecionado.nomeProduto}</h4>
                  <span className="badge badge-primary">{produtoSelecionado.categoria}</span>
                </div>
              </div>
              
              <p style={{ color: '#666', marginBottom: '0.5rem' }}>
                <strong>Descrição:</strong> {produtoSelecionado.descricao}
              </p>
              
              {produtoSelecionado.codigoBarras && (
                <p style={{ color: '#666', marginBottom: '0.5rem' }}>
                  <strong>Código de Barras:</strong> {produtoSelecionado.codigoBarras}
                </p>
              )}
              
              <p style={{ color: '#666', margin: 0 }}>
                <strong>Estoque:</strong> {produtoSelecionado.quantidadeEstoque} unidades
              </p>
            </div>

            {/* Lista de Fornecedores Associados */}
            {loadingAssociacao ? (
              <Loading message="Carregando fornecedores..." />
            ) : (
              <div>
                <h4 style={{ marginBottom: '1rem' }}>
                  Fornecedores ({fornecedoresDoProduto.length})
                </h4>
                
                {fornecedoresDoProduto.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🏢</div>
                    <p style={{ color: '#666' }}>Nenhum fornecedor associado a este produto</p>
                    <button
                      onClick={() => setShowModal(true)}
                      className="btn btn-primary"
                      disabled={obterFornecedoresDisponiveis().length === 0}
                    >
                      ➕ Associar Primeiro Fornecedor
                    </button>
                  </div>
                ) : (
                  <div>
                    {fornecedoresDoProduto.map(fornecedor => (
                      <div
                        key={fornecedor.id}
                        style={{
                          padding: '1rem',
                          border: '1px solid #e0e0e0',
                          borderRadius: '8px',
                          marginBottom: '0.5rem',
                          backgroundColor: 'white'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ flex: 1 }}>
                            <h5 style={{ marginBottom: '0.5rem', color: '#333' }}>
                              {fornecedor.nomeEmpresa}
                            </h5>
                            <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                              <strong>CNPJ:</strong> {fornecedor.cnpj}
                            </p>
                            <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                              <strong>Contato:</strong> {fornecedor.contatoPrincipal}
                            </p>
                            <p style={{ color: '#666', fontSize: '0.9rem', margin: 0 }}>
                              <strong>E-mail:</strong> {fornecedor.email}
                            </p>
                          </div>
                          <button
                            onClick={() => desassociarFornecedor(fornecedor.id)}
                            className="btn btn-sm btn-danger"
                            style={{ marginLeft: '1rem' }}
                          >
                            🗑️ Desassociar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {obterFornecedoresDisponiveis().length === 0 && fornecedoresDoProduto.length > 0 && (
                  <div style={{ 
                    padding: '1rem', 
                    backgroundColor: '#fff3cd', 
                    border: '1px solid #ffc107', 
                    borderRadius: '8px',
                    marginTop: '1rem'
                  }}>
                    <p style={{ color: '#856404', margin: 0 }}>
                      ⚠️ Todos os fornecedores disponíveis já estão associados a este produto.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Associacoes;
