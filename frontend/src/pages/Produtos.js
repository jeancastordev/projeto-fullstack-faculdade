import React, { useState, useEffect } from 'react';
import ProdutoService from '../services/ProdutoService';
import Loading from '../components/Loading';
import Message from '../components/Message';

const Produtos = () => {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingProduto, setEditingProduto] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [categoriaFilter, setCategoriaFilter] = useState('');
  
  const [formData, setFormData] = useState({
    nomeProduto: '',
    codigoBarras: '',
    descricao: '',
    quantidadeEstoque: 0,
    categoria: '',
    dataValidade: '',
    imagemProduto: ''
  });
  const [formErrors, setFormErrors] = useState({});

  const categorias = ProdutoService.obterCategorias();

  useEffect(() => {
    carregarProdutos();
  }, [categoriaFilter]);

  const carregarProdutos = async () => {
    try {
      setLoading(true);
      const response = await ProdutoService.listarTodos(categoriaFilter);
      setProdutos(response.dados);
    } catch (error) {
      setMessage({
        tipo: 'error',
        texto: error.mensagem || 'Erro ao carregar produtos'
      });
    } finally {
      setLoading(false);
    }
  };

  const limparFormulario = () => {
    setFormData({
      nomeProduto: '',
      codigoBarras: '',
      descricao: '',
      quantidadeEstoque: 0,
      categoria: '',
      dataValidade: '',
      imagemProduto: ''
    });
    setFormErrors({});
    setEditingProduto(null);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const validarFormulario = () => {
    const erros = {};

    if (!formData.nomeProduto.trim()) {
      erros.nomeProduto = 'Nome do produto é obrigatório';
    }

    if (!formData.descricao.trim()) {
      erros.descricao = 'Descrição é obrigatória';
    }

    if (!formData.categoria.trim()) {
      erros.categoria = 'Categoria é obrigatória';
    }

    if (formData.quantidadeEstoque < 0) {
      erros.quantidadeEstoque = 'Quantidade não pode ser negativa';
    }

    // Validar arquivo de imagem se foi selecionado
    if (selectedFile) {
      const erroArquivo = ProdutoService.validarArquivoImagem(selectedFile);
      if (erroArquivo) {
        erros.imagemProduto = erroArquivo;
      }
    }

    setFormErrors(erros);
    return Object.keys(erros).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validarFormulario()) {
      return;
    }

    try {
      if (editingProduto) {
        await ProdutoService.atualizar(editingProduto.id, formData, selectedFile);
        setMessage({
          tipo: 'success',
          texto: 'Produto atualizado com sucesso!'
        });
      } else {
        await ProdutoService.criar(formData, selectedFile);
        setMessage({
          tipo: 'success',
          texto: 'Produto cadastrado com sucesso!'
        });
      }

      limparFormulario();
      setShowForm(false);
      carregarProdutos();
    } catch (error) {
      setMessage({
        tipo: 'error',
        texto: error.mensagem || 'Erro ao salvar produto'
      });

      if (error.erros && error.erros.length > 0) {
        const novosErros = {};
        error.erros.forEach(erro => {
          if (erro.includes('código') || erro.includes('barras')) novosErros.codigoBarras = erro;
          else if (erro.includes('nome') || erro.includes('Nome')) novosErros.nomeProduto = erro;
          else if (erro.includes('descrição') || erro.includes('Descrição')) novosErros.descricao = erro;
          else if (erro.includes('categoria') || erro.includes('Categoria')) novosErros.categoria = erro;
          else if (erro.includes('quantidade')) novosErros.quantidadeEstoque = erro;
          else if (erro.includes('data') || erro.includes('validade')) novosErros.dataValidade = erro;
        });
        setFormErrors(novosErros);
      }
    }
  };

  const handleEdit = (produto) => {
    setFormData({
      nomeProduto: produto.nomeProduto,
      codigoBarras: produto.codigoBarras || '',
      descricao: produto.descricao,
      quantidadeEstoque: produto.quantidadeEstoque,
      categoria: produto.categoria,
      dataValidade: produto.dataValidade ? ProdutoService.formatarDataParaInput(produto.dataValidade) : '',
      imagemProduto: produto.imagemProduto || ''
    });
    setEditingProduto(produto);
    setFormErrors({});
    setSelectedFile(null);
    
    // Definir preview da imagem existente
    if (produto.imagemProduto) {
      setPreviewUrl(ProdutoService.obterUrlImagem(produto.imagemProduto));
    } else {
      setPreviewUrl(null);
    }
    
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este produto?')) {
      return;
    }

    try {
      await ProdutoService.deletar(id);
      setMessage({
        tipo: 'success',
        texto: 'Produto excluído com sucesso!'
      });
      carregarProdutos();
    } catch (error) {
      setMessage({
        tipo: 'error',
        texto: error.mensagem || 'Erro ao excluir produto'
      });
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Limpar erro do campo quando o usuário começar a digitar
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar arquivo
      const erro = ProdutoService.validarArquivoImagem(file);
      if (erro) {
        setFormErrors(prev => ({
          ...prev,
          imagemProduto: erro
        }));
        setSelectedFile(null);
        setPreviewUrl(null);
        return;
      }

      setSelectedFile(file);
      
      // Criar preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);

      // Limpar erro de imagem
      if (formErrors.imagemProduto) {
        setFormErrors(prev => ({
          ...prev,
          imagemProduto: ''
        }));
      }
    } else {
      setSelectedFile(null);
      setPreviewUrl(editingProduto && formData.imagemProduto ? 
        ProdutoService.obterUrlImagem(formData.imagemProduto) : null);
    }
  };

  if (loading) {
    return <Loading message="Carregando produtos..." />;
  }

  return (
    <div className="container">
      {message && (
        <Message tipo={message.tipo} onClose={() => setMessage(null)}>
          {message.texto}
        </Message>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">📦 Gerenciar Produtos</h2>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <select
              value={categoriaFilter}
              onChange={(e) => setCategoriaFilter(e.target.value)}
              className="form-select"
              style={{ width: 'auto', minWidth: '150px' }}
            >
              <option value="">Todas as categorias</option>
              {categorias.map((categoria, index) => (
                <option key={index} value={categoria}>{categoria}</option>
              ))}
            </select>
            <button
              onClick={() => {
                limparFormulario();
                setShowForm(!showForm);
              }}
              className="btn btn-primary"
            >
              {showForm ? '❌ Cancelar' : '➕ Novo Produto'}
            </button>
          </div>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="form">
            <h3 style={{ marginBottom: '1.5rem', color: '#333' }}>
              {editingProduto ? '✏️ Editar Produto' : '➕ Cadastrar Produto'}
            </h3>

            <div className="form-group">
              <label className="form-label">
                Nome do Produto <span className="form-required">*</span>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Insira o nome do produto"
                value={formData.nomeProduto}
                onChange={(e) => handleInputChange('nomeProduto', e.target.value)}
              />
              {formErrors.nomeProduto && (
                <div className="form-error">{formErrors.nomeProduto}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Código de Barras</label>
              <input
                type="text"
                className="form-input"
                placeholder="Insira o código de barras"
                value={formData.codigoBarras}
                onChange={(e) => handleInputChange('codigoBarras', e.target.value)}
              />
              {formErrors.codigoBarras && (
                <div className="form-error">{formErrors.codigoBarras}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Descrição <span className="form-required">*</span>
              </label>
              <textarea
                className="form-textarea"
                placeholder="Descreva brevemente o produto"
                value={formData.descricao}
                onChange={(e) => handleInputChange('descricao', e.target.value)}
              />
              {formErrors.descricao && (
                <div className="form-error">{formErrors.descricao}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Quantidade em Estoque</label>
              <input
                type="number"
                className="form-input"
                placeholder="Quantidade disponível"
                min="0"
                value={formData.quantidadeEstoque}
                onChange={(e) => handleInputChange('quantidadeEstoque', parseInt(e.target.value) || 0)}
              />
              {formErrors.quantidadeEstoque && (
                <div className="form-error">{formErrors.quantidadeEstoque}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Categoria <span className="form-required">*</span>
              </label>
              <select
                className="form-select"
                value={formData.categoria}
                onChange={(e) => handleInputChange('categoria', e.target.value)}
              >
                <option value="">Selecione uma categoria</option>
                {categorias.map((categoria, index) => (
                  <option key={index} value={categoria}>{categoria}</option>
                ))}
              </select>
              {formErrors.categoria && (
                <div className="form-error">{formErrors.categoria}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Data de Validade (se aplicável)</label>
              <input
                type="date"
                className="form-input"
                value={formData.dataValidade}
                onChange={(e) => handleInputChange('dataValidade', e.target.value)}
              />
              {formErrors.dataValidade && (
                <div className="form-error">{formErrors.dataValidade}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Imagem do Produto (se aplicável)</label>
              <div className="form-file">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <p>📷 Clique para selecionar uma imagem (máx. 5MB)</p>
              </div>
              {formErrors.imagemProduto && (
                <div className="form-error">{formErrors.imagemProduto}</div>
              )}
              {previewUrl && (
                <div style={{ marginTop: '1rem' }}>
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="image-preview"
                  />
                </div>
              )}
            </div>

            <div className="btn-group">
              <button type="submit" className="btn btn-success">
                {editingProduto ? '💾 Atualizar' : '✅ Cadastrar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  limparFormulario();
                  setShowForm(false);
                }}
                className="btn btn-secondary"
              >
                ❌ Cancelar
              </button>
            </div>
          </form>
        )}
      </div>

      {produtos.length === 0 ? (
        <div className="card">
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
            <h3 style={{ color: '#666', marginBottom: '0.5rem' }}>
              {categoriaFilter ? 
                `Nenhum produto na categoria "${categoriaFilter}"` : 
                'Nenhum produto cadastrado'
              }
            </h3>
            <p style={{ color: '#999' }}>
              {categoriaFilter ? 
                'Tente selecionar outra categoria ou clique em "Novo Produto" para adicionar produtos.' :
                'Clique em "Novo Produto" para começar a cadastrar seus produtos.'
              }
            </p>
          </div>
        </div>
      ) : (
        <div className="grid">
          {produtos.map((produto) => (
            <div key={produto.id} className="card">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                {produto.imagemProduto && (
                  <img
                    src={ProdutoService.obterUrlImagem(produto.imagemProduto)}
                    alt={produto.nomeProduto}
                    className="image-thumbnail"
                  />
                )}
                <div style={{ flex: 1 }}>
                  <h3 style={{ marginBottom: '0.5rem', color: '#333' }}>
                    {produto.nomeProduto}
                  </h3>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <span className="badge badge-primary">{produto.categoria}</span>
                  </div>
                  <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    {produto.descricao}
                  </p>
                  {produto.codigoBarras && (
                    <p style={{ fontSize: '0.8rem', color: '#999', marginBottom: '0.25rem' }}>
                      <strong>Código:</strong> {produto.codigoBarras}
                    </p>
                  )}
                  <p style={{ fontSize: '0.8rem', color: '#999', marginBottom: '0.25rem' }}>
                    <strong>Estoque:</strong> {produto.quantidadeEstoque} unidades
                  </p>
                  {produto.dataValidade && (
                    <p style={{ fontSize: '0.8rem', color: '#999', marginBottom: '1rem' }}>
                      <strong>Validade:</strong> {ProdutoService.formatarData(produto.dataValidade)}
                    </p>
                  )}
                  <div className="btn-group">
                    <button
                      onClick={() => handleEdit(produto)}
                      className="btn btn-sm btn-warning"
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => handleDelete(produto.id)}
                      className="btn btn-sm btn-danger"
                    >
                      🗑️ Excluir
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Produtos;
