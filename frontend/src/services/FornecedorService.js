import api from './api';

class FornecedorService {
  // Listar todos os fornecedores
  static async listarTodos() {
    try {
      const response = await api.get('/fornecedores');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Buscar fornecedor por ID
  static async buscarPorId(id) {
    try {
      const response = await api.get(`/fornecedores/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Criar novo fornecedor
  static async criar(dadosFornecedor) {
    try {
      const response = await api.post('/fornecedores', dadosFornecedor);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Atualizar fornecedor
  static async atualizar(id, dadosFornecedor) {
    try {
      const response = await api.put(`/fornecedores/${id}`, dadosFornecedor);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Deletar fornecedor
  static async deletar(id) {
    try {
      const response = await api.delete(`/fornecedores/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Validar CNPJ
  static validarCNPJ(cnpj) {
    const cnpjLimpo = cnpj.replace(/\D/g, '');
    return cnpjLimpo.length === 14;
  }

  // Formatar CNPJ
  static formatarCNPJ(cnpj) {
    const cnpjLimpo = cnpj.replace(/\D/g, '');
    return cnpjLimpo.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }

  // Validar email
  static validarEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Formatar telefone
  static formatarTelefone(telefone) {
    const telefoneLimpo = telefone.replace(/\D/g, '');
    if (telefoneLimpo.length === 10) {
      return telefoneLimpo.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    } else if (telefoneLimpo.length === 11) {
      return telefoneLimpo.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    return telefone;
  }

  // Tratar erros da API
  static handleError(error) {
    if (error.response) {
      // Erro com resposta do servidor
      const { data } = error.response;
      return {
        status: error.response.status,
        mensagem: data.mensagem || 'Erro no servidor',
        erros: data.erros || []
      };
    } else if (error.request) {
      // Erro de rede
      return {
        status: 500,
        mensagem: 'Erro de conexão com o servidor',
        erros: []
      };
    } else {
      // Erro desconhecido
      return {
        status: 500,
        mensagem: 'Erro desconhecido',
        erros: []
      };
    }
  }
}

export default FornecedorService;
