import React, { useState, useEffect } from 'react';
import FornecedorService from '../services/FornecedorService';
import CepService from '../services/CepService';
import Loading from '../components/Loading';
import Message from '../components/Message';

const Fornecedores = () => {
  const [fornecedores, setFornecedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingFornecedor, setEditingFornecedor] = useState(null);
  const [formData, setFormData] = useState({
    nomeEmpresa: '',
    cnpj: '',
    cep: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
    telefone: '',
    email: '',
    contatoPrincipal: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [buscandoCep, setBuscandoCep] = useState(false);

  useEffect(() => {
    carregarFornecedores();
  }, []);

  const carregarFornecedores = async () => {
    try {
      setLoading(true);
      const response = await FornecedorService.listarTodos();
      setFornecedores(response.dados);
    } catch (error) {
      setMessage({
        tipo: 'error',
        texto: error.mensagem || 'Erro ao carregar fornecedores'
      });
    } finally {
      setLoading(false);
    }
  };

  const limparFormulario = () => {
    setFormData({
      nomeEmpresa: '',
      cnpj: '',
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      estado: '',
      telefone: '',
      email: '',
      contatoPrincipal: ''
    });
    setFormErrors({});
    setEditingFornecedor(null);
    setBuscandoCep(false);
  };

  const validarFormulario = () => {
    const erros = {};

    if (!formData.nomeEmpresa.trim()) {
      erros.nomeEmpresa = 'Nome da empresa é obrigatório';
    }

    if (!formData.cnpj.trim()) {
      erros.cnpj = 'CNPJ é obrigatório';
    } else if (!FornecedorService.validarCNPJ(formData.cnpj)) {
      erros.cnpj = 'CNPJ inválido';
    }

    // Validação de endereço
    if (!formData.cep.trim()) {
      erros.cep = 'CEP é obrigatório';
    } else if (!CepService.validarCep(formData.cep)) {
      erros.cep = 'CEP inválido';
    }

    if (!formData.logradouro.trim()) {
      erros.logradouro = 'Logradouro é obrigatório';
    }

    if (!formData.numero.trim()) {
      erros.numero = 'Número é obrigatório';
    }

    if (!formData.bairro.trim()) {
      erros.bairro = 'Bairro é obrigatório';
    }

    if (!formData.cidade.trim()) {
      erros.cidade = 'Cidade é obrigatória';
    }

    if (!formData.estado.trim()) {
      erros.estado = 'Estado é obrigatório';
    }

    if (!formData.telefone.trim()) {
      erros.telefone = 'Telefone é obrigatório';
    }

    if (!formData.email.trim()) {
      erros.email = 'E-mail é obrigatório';
    } else if (!FornecedorService.validarEmail(formData.email)) {
      erros.email = 'E-mail inválido';
    }

    if (!formData.contatoPrincipal.trim()) {
      erros.contatoPrincipal = 'Contato principal é obrigatório';
    }

    setFormErrors(erros);
    return Object.keys(erros).length === 0;
  };

  // Função para buscar endereço pelo CEP
  const buscarCep = async (cep) => {
    if (!CepService.validarCep(cep)) {
      return;
    }

    setBuscandoCep(true);
    setFormErrors(prev => ({ ...prev, cep: '' }));

    try {
      const resultado = await CepService.buscarPorCep(cep);
      
      if (resultado.sucesso) {
        const { dados } = resultado;
        
        setFormData(prev => ({
          ...prev,
          logradouro: dados.logradouro || '',
          bairro: dados.bairro || '',
          cidade: dados.cidade || '',
          estado: dados.estado || '',
          cep: CepService.formatarCep(cep)
        }));

        setMessage({
          tipo: 'success',
          texto: '📍 Endereço encontrado e preenchido automaticamente!'
        });

        // Focar no campo número após preencher o endereço
        setTimeout(() => {
          const numeroInput = document.querySelector('input[name="numero"]');
          if (numeroInput) numeroInput.focus();
        }, 100);

      } else {
        setFormErrors(prev => ({
          ...prev,
          cep: resultado.erro || 'CEP não encontrado'
        }));
        
        setMessage({
          tipo: 'warning',
          texto: `⚠️ ${resultado.erro || 'CEP não encontrado'}. Você pode preencher o endereço manualmente.`
        });
      }
    } catch (error) {
      setFormErrors(prev => ({
        ...prev,
        cep: 'Erro ao buscar CEP'
      }));
      
      setMessage({
        tipo: 'error',
        texto: '❌ Erro ao buscar CEP. Verifique sua conexão.'
      });
    } finally {
      setBuscandoCep(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validarFormulario()) {
      return;
    }

    try {
      if (editingFornecedor) {
        await FornecedorService.atualizar(editingFornecedor.id, formData);
        setMessage({
          tipo: 'success',
          texto: 'Fornecedor atualizado com sucesso!'
        });
      } else {
        await FornecedorService.criar(formData);
        setMessage({
          tipo: 'success',
          texto: 'Fornecedor cadastrado com sucesso!'
        });
      }

      limparFormulario();
      setShowForm(false);
      carregarFornecedores();
    } catch (error) {
      setMessage({
        tipo: 'error',
        texto: error.mensagem || 'Erro ao salvar fornecedor'
      });

      if (error.erros && error.erros.length > 0) {
        const novosErros = {};
        error.erros.forEach(erro => {
          // Mapear erros do backend para campos do formulário
          if (erro.includes('CNPJ')) novosErros.cnpj = erro;
          else if (erro.includes('email') || erro.includes('E-mail')) novosErros.email = erro;
          else if (erro.includes('nome') || erro.includes('Nome')) novosErros.nomeEmpresa = erro;
          else if (erro.includes('telefone') || erro.includes('Telefone')) novosErros.telefone = erro;
          else if (erro.includes('endereço') || erro.includes('Endereço')) novosErros.endereco = erro;
          else if (erro.includes('contato') || erro.includes('Contato')) novosErros.contatoPrincipal = erro;
        });
        setFormErrors(novosErros);
      }
    }
  };

  const handleEdit = (fornecedor) => {
    setFormData({
      nomeEmpresa: fornecedor.nomeEmpresa,
      cnpj: fornecedor.cnpj,
      cep: fornecedor.cep || '',
      logradouro: fornecedor.logradouro || '',
      numero: fornecedor.numero || '',
      complemento: fornecedor.complemento || '',
      bairro: fornecedor.bairro || '',
      cidade: fornecedor.cidade || '',
      estado: fornecedor.estado || '',
      telefone: fornecedor.telefone,
      email: fornecedor.email,
      contatoPrincipal: fornecedor.contatoPrincipal
    });
    setEditingFornecedor(fornecedor);
    setFormErrors({});
    setBuscandoCep(false);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este fornecedor?')) {
      return;
    }

    try {
      await FornecedorService.deletar(id);
      setMessage({
        tipo: 'success',
        texto: 'Fornecedor excluído com sucesso!'
      });
      carregarFornecedores();
    } catch (error) {
      setMessage({
        tipo: 'error',
        texto: error.mensagem || 'Erro ao excluir fornecedor'
      });
    }
  };

  const formatarCNPJ = (value) => {
    const cnpj = value.replace(/\D/g, '');
    if (cnpj.length <= 14) {
      return cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    }
    return value;
  };

  const formatarTelefone = (value) => {
    const telefone = value.replace(/\D/g, '');
    if (telefone.length <= 11) {
      if (telefone.length === 10) {
        return telefone.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
      } else if (telefone.length === 11) {
        return telefone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
      }
    }
    return value;
  };

  const handleInputChange = (field, value) => {
    if (field === 'cnpj') {
      value = formatarCNPJ(value);
    } else if (field === 'telefone') {
      value = formatarTelefone(value);
    } else if (field === 'cep') {
      // Limpar CEP e formatar
      const cepLimpo = value.replace(/\D/g, '');
      if (cepLimpo.length <= 8) {
        value = CepService.formatarCep(cepLimpo);
        
        // Buscar CEP automaticamente quando completo
        if (cepLimpo.length === 8) {
          buscarCep(cepLimpo);
        }
      } else {
        return; // Não permitir mais que 8 dígitos
      }
    }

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

  // Formatar endereço completo para exibição
  const formatarEnderecoCompleto = (fornecedor) => {
    if (fornecedor.logradouro) {
      const partes = [
        fornecedor.logradouro,
        fornecedor.numero,
        fornecedor.complemento,
        fornecedor.bairro,
        fornecedor.cidade,
        fornecedor.estado,
        fornecedor.cep
      ].filter(parte => parte && parte.trim() !== '');
      
      return partes.join(', ');
    }
    
    // Fallback para fornecedores antigos
    return fornecedor.endereco || 'Endereço não informado';
  };

  if (loading) {
    return <Loading message="Carregando fornecedores..." />;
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
          <h2 className="card-title">🏢 Gerenciar Fornecedores</h2>
          <button
            onClick={() => {
              limparFormulario();
              setShowForm(!showForm);
            }}
            className="btn btn-primary"
          >
            {showForm ? '❌ Cancelar' : '➕ Novo Fornecedor'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="form">
            <h3 style={{ marginBottom: '1.5rem', color: '#333' }}>
              {editingFornecedor ? '✏️ Editar Fornecedor' : '➕ Cadastrar Fornecedor'}
            </h3>

            <div className="form-group">
              <label className="form-label">
                Nome da Empresa <span className="form-required">*</span>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Insira o nome da empresa"
                value={formData.nomeEmpresa}
                onChange={(e) => handleInputChange('nomeEmpresa', e.target.value)}
              />
              {formErrors.nomeEmpresa && (
                <div className="form-error">{formErrors.nomeEmpresa}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                CNPJ <span className="form-required">*</span>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="00.000.000/0000-00"
                value={formData.cnpj}
                onChange={(e) => handleInputChange('cnpj', e.target.value)}
                maxLength="18"
              />
              {formErrors.cnpj && (
                <div className="form-error">{formErrors.cnpj}</div>
              )}
            </div>

            {/* Seção de Endereço */}
            <div style={{ 
              border: '2px solid #e0e0e0', 
              borderRadius: '8px', 
              padding: '1.5rem', 
              marginBottom: '1.5rem',
              backgroundColor: '#f9f9f9'
            }}>
              <h4 style={{ marginBottom: '1rem', color: '#555', display: 'flex', alignItems: 'center' }}>
                📍 Endereço da Empresa
              </h4>

              {/* CEP */}
              <div className="form-group">
                <label className="form-label">
                  CEP <span className="form-required">*</span>
                  {buscandoCep && <span style={{ color: '#666', fontSize: '0.8rem' }}> (Buscando...)</span>}
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="00000-000"
                  value={formData.cep}
                  onChange={(e) => handleInputChange('cep', e.target.value)}
                  maxLength="9"
                  disabled={buscandoCep}
                />
                {formErrors.cep && (
                  <div className="form-error">{formErrors.cep}</div>
                )}
                <small style={{ color: '#666', fontSize: '0.8rem' }}>
                  💡 Digite o CEP para preenchimento automático do endereço
                </small>
              </div>

              {/* Logradouro e Número na mesma linha */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">
                    Logradouro <span className="form-required">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Rua, Avenida, etc."
                    value={formData.logradouro}
                    onChange={(e) => handleInputChange('logradouro', e.target.value)}
                  />
                  {formErrors.logradouro && (
                    <div className="form-error">{formErrors.logradouro}</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Número <span className="form-required">*</span>
                  </label>
                  <input
                    type="text"
                    name="numero"
                    className="form-input"
                    placeholder="123"
                    value={formData.numero}
                    onChange={(e) => handleInputChange('numero', e.target.value)}
                  />
                  {formErrors.numero && (
                    <div className="form-error">{formErrors.numero}</div>
                  )}
                </div>
              </div>

              {/* Complemento */}
              <div className="form-group">
                <label className="form-label">
                  Complemento
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Apartamento, Bloco, Sala (opcional)"
                  value={formData.complemento}
                  onChange={(e) => handleInputChange('complemento', e.target.value)}
                />
              </div>

              {/* Bairro, Cidade e Estado */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">
                    Bairro <span className="form-required">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Nome do bairro"
                    value={formData.bairro}
                    onChange={(e) => handleInputChange('bairro', e.target.value)}
                  />
                  {formErrors.bairro && (
                    <div className="form-error">{formErrors.bairro}</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Cidade <span className="form-required">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Nome da cidade"
                    value={formData.cidade}
                    onChange={(e) => handleInputChange('cidade', e.target.value)}
                  />
                  {formErrors.cidade && (
                    <div className="form-error">{formErrors.cidade}</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    UF <span className="form-required">*</span>
                  </label>
                  <select
                    className="form-input"
                    value={formData.estado}
                    onChange={(e) => handleInputChange('estado', e.target.value)}
                    style={{ height: '40px' }}
                  >
                    <option value="">--</option>
                    {CepService.getEstados().map(estado => (
                      <option key={estado.uf} value={estado.uf}>
                        {estado.uf}
                      </option>
                    ))}
                  </select>
                  {formErrors.estado && (
                    <div className="form-error">{formErrors.estado}</div>
                  )}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Telefone <span className="form-required">*</span>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="(00) 00000-0000"
                value={formData.telefone}
                onChange={(e) => handleInputChange('telefone', e.target.value)}
                maxLength="15"
              />
              {formErrors.telefone && (
                <div className="form-error">{formErrors.telefone}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                E-mail <span className="form-required">*</span>
              </label>
              <input
                type="email"
                className="form-input"
                placeholder="exemplo@fornecedor.com"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
              />
              {formErrors.email && (
                <div className="form-error">{formErrors.email}</div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                Contato Principal <span className="form-required">*</span>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Nome do contato principal"
                value={formData.contatoPrincipal}
                onChange={(e) => handleInputChange('contatoPrincipal', e.target.value)}
              />
              {formErrors.contatoPrincipal && (
                <div className="form-error">{formErrors.contatoPrincipal}</div>
              )}
            </div>

            <div className="btn-group">
              <button type="submit" className="btn btn-success">
                {editingFornecedor ? '💾 Atualizar' : '✅ Cadastrar'}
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

      {fornecedores.length === 0 ? (
        <div className="card">
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏢</div>
            <h3 style={{ color: '#666', marginBottom: '0.5rem' }}>Nenhum fornecedor cadastrado</h3>
            <p style={{ color: '#999' }}>
              Clique em "Novo Fornecedor" para começar a cadastrar seus fornecedores.
            </p>
          </div>
        </div>
      ) : (
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>📋 Lista de Fornecedores ({fornecedores.length})</h3>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Empresa</th>
                  <th>CNPJ</th>
                  <th>Contato</th>
                  <th>Telefone</th>
                  <th>E-mail</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {fornecedores.map((fornecedor) => (
                  <tr key={fornecedor.id}>
                    <td>
                      <strong>{fornecedor.nomeEmpresa}</strong>
                      <br />
                      <small style={{ color: '#666' }}>{formatarEnderecoCompleto(fornecedor)}</small>
                    </td>
                    <td>{fornecedor.cnpj}</td>
                    <td>{fornecedor.contatoPrincipal}</td>
                    <td>{fornecedor.telefone}</td>
                    <td>{fornecedor.email}</td>
                    <td>
                      <div className="btn-group">
                        <button
                          onClick={() => handleEdit(fornecedor)}
                          className="btn btn-sm btn-warning"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDelete(fornecedor.id)}
                          className="btn btn-sm btn-danger"
                        >
                          🗑️ Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fornecedores;
