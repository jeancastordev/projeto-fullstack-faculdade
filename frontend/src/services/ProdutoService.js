import api from './api';

class ProdutoService {
  // Listar todos os produtos
  static async listarTodos(categoria = null) {
    try {
      const url = categoria ? `/produtos?categoria=${categoria}` : '/produtos';
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Buscar produto por ID
  static async buscarPorId(id) {
    try {
      const response = await api.get(`/produtos/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Criar novo produto
  static async criar(dadosProduto, arquivo = null) {
    try {
      const formData = new FormData();
      
      // Adicionar dados do produto
      Object.keys(dadosProduto).forEach(key => {
        if (dadosProduto[key] !== null && dadosProduto[key] !== undefined) {
          formData.append(key, dadosProduto[key]);
        }
      });

      // Adicionar arquivo se existir
      if (arquivo) {
        formData.append('imagemProduto', arquivo);
      }

      const response = await api.post('/produtos', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Atualizar produto
  static async atualizar(id, dadosProduto, arquivo = null) {
    try {
      const formData = new FormData();
      
      // Adicionar dados do produto
      Object.keys(dadosProduto).forEach(key => {
        if (dadosProduto[key] !== null && dadosProduto[key] !== undefined) {
          formData.append(key, dadosProduto[key]);
        }
      });

      // Adicionar arquivo se existir
      if (arquivo) {
        formData.append('imagemProduto', arquivo);
      }

      const response = await api.put(`/produtos/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Deletar produto
  static async deletar(id) {
    try {
      const response = await api.delete(`/produtos/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Buscar fornecedores do produto
  static async buscarFornecedores(produtoId) {
    try {
      const response = await api.get(`/produtos/${produtoId}/fornecedores`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Associar fornecedor ao produto
  static async associarFornecedor(produtoId, fornecedorId) {
    try {
      const response = await api.post(`/produtos/${produtoId}/fornecedores`, {
        fornecedorId: fornecedorId
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Desassociar fornecedor do produto
  static async desassociarFornecedor(produtoId, fornecedorId) {
    try {
      const response = await api.delete(`/produtos/${produtoId}/fornecedores`, {
        data: { fornecedorId: fornecedorId }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Obter URL da imagem
  static obterUrlImagem(nomeImagem) {
    if (!nomeImagem) return null;
    return `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/uploads/${nomeImagem}`;
  }

  // Categorias predefinidas
  static obterCategorias() {
    return [
      'Eletrônicos',
      'Alimentos',
      'Vestuário',
      'Casa e Jardim',
      'Esportes',
      'Livros',
      'Brinquedos',
      'Beleza e Saúde',
      'Automóveis',
      'Informática',
      'Móveis',
      'Ferramentas',
      'Outro'
    ];
  }

  // Validar arquivo de imagem
  static validarArquivoImagem(arquivo) {
    const tiposPermitidos = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    const tamanhoMaximo = 5 * 1024 * 1024; // 5MB

    if (!tiposPermitidos.includes(arquivo.type)) {
      return 'Apenas arquivos de imagem (JPEG, PNG, GIF) são permitidos';
    }

    if (arquivo.size > tamanhoMaximo) {
      return 'Arquivo muito grande! Tamanho máximo: 5MB';
    }

    return null;
  }

  // Formatar data para exibição
  static formatarData(data) {
    if (!data) return '';
    return new Date(data).toLocaleDateString('pt-BR');
  }

  // Formatar data para input
  static formatarDataParaInput(data) {
    if (!data) return '';
    return new Date(data).toISOString().split('T')[0];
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

export default ProdutoService;
