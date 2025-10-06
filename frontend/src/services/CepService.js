class CepService {
  static BASE_URL = 'https://viacep.com.br/ws';

  /**
   * Buscar informações do endereço pelo CEP
   * @param {string} cep - CEP a ser consultado
   * @returns {Promise<Object>} Dados do endereço
   */
  static async buscarPorCep(cep) {
    try {
      const cepLimpo = this.limparCep(cep);
      
      if (!this.validarCep(cepLimpo)) {
        throw new Error('CEP inválido');
      }

      const response = await fetch(`${this.BASE_URL}/${cepLimpo}/json/`);
      
      if (!response.ok) {
        throw new Error('Erro na consulta do CEP');
      }

      const dados = await response.json();

      if (dados.erro) {
        throw new Error('CEP não encontrado');
      }

      return {
        sucesso: true,
        dados: {
          cep: dados.cep,
          logradouro: dados.logradouro,
          complemento: dados.complemento,
          bairro: dados.bairro,
          cidade: dados.localidade,
          estado: dados.uf,
          ibge: dados.ibge,
          gia: dados.gia,
          ddd: dados.ddd,
          siafi: dados.siafi
        }
      };

    } catch (error) {
      return {
        sucesso: false,
        erro: error.message
      };
    }
  }

  /**
   * Validar formato do CEP
   * @param {string} cep - CEP a ser validado
   * @returns {boolean} True se CEP for válido
   */
  static validarCep(cep) {
    if (!cep) return false;
    
    const cepRegex = /^[0-9]{8}$/;
    const cepLimpo = this.limparCep(cep);
    
    return cepRegex.test(cepLimpo);
  }

  /**
   * Limpar CEP removendo caracteres não numéricos
   * @param {string} cep - CEP a ser limpo
   * @returns {string} CEP apenas com números
   */
  static limparCep(cep) {
    if (!cep) return '';
    return cep.replace(/\D/g, '');
  }

  /**
   * Formatar CEP com máscara
   * @param {string} cep - CEP a ser formatado
   * @returns {string} CEP formatado (00000-000)
   */
  static formatarCep(cep) {
    const cepLimpo = this.limparCep(cep);
    
    if (cepLimpo.length !== 8) {
      return cepLimpo;
    }
    
    return cepLimpo.replace(/(\d{5})(\d{3})/, '$1-$2');
  }

  /**
   * Buscar CEPs por endereço (busca aproximada)
   * @param {string} estado - UF do estado
   * @param {string} cidade - Nome da cidade
   * @param {string} logradouro - Nome da rua/logradouro
   * @returns {Promise<Object>} Lista de CEPs encontrados
   */
  static async buscarPorEndereco(estado, cidade, logradouro) {
    try {
      if (!estado || !cidade || !logradouro) {
        throw new Error('Estado, cidade e logradouro são obrigatórios');
      }

      const url = `${this.BASE_URL}/${estado}/${cidade}/${logradouro}/json/`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Erro na consulta de endereço');
      }

      const dados = await response.json();

      if (!Array.isArray(dados) || dados.length === 0) {
        throw new Error('Endereço não encontrado');
      }

      return {
        sucesso: true,
        dados: dados.map(item => ({
          cep: item.cep,
          logradouro: item.logradouro,
          complemento: item.complemento,
          bairro: item.bairro,
          cidade: item.localidade,
          estado: item.uf,
          ibge: item.ibge
        }))
      };

    } catch (error) {
      return {
        sucesso: false,
        erro: error.message
      };
    }
  }

  /**
   * Verificar se o CEP está no formato correto para exibição
   * @param {string} cep - CEP a ser verificado
   * @returns {boolean} True se estiver formatado corretamente
   */
  static estaFormatado(cep) {
    if (!cep) return false;
    const formatoRegex = /^\d{5}-\d{3}$/;
    return formatoRegex.test(cep);
  }

  /**
   * Obter lista de estados brasileiros
   * @returns {Array} Array com estados do Brasil
   */
  static getEstados() {
    return [
      { uf: 'AC', nome: 'Acre' },
      { uf: 'AL', nome: 'Alagoas' },
      { uf: 'AP', nome: 'Amapá' },
      { uf: 'AM', nome: 'Amazonas' },
      { uf: 'BA', nome: 'Bahia' },
      { uf: 'CE', nome: 'Ceará' },
      { uf: 'DF', nome: 'Distrito Federal' },
      { uf: 'ES', nome: 'Espírito Santo' },
      { uf: 'GO', nome: 'Goiás' },
      { uf: 'MA', nome: 'Maranhão' },
      { uf: 'MT', nome: 'Mato Grosso' },
      { uf: 'MS', nome: 'Mato Grosso do Sul' },
      { uf: 'MG', nome: 'Minas Gerais' },
      { uf: 'PA', nome: 'Pará' },
      { uf: 'PB', nome: 'Paraíba' },
      { uf: 'PR', nome: 'Paraná' },
      { uf: 'PE', nome: 'Pernambuco' },
      { uf: 'PI', nome: 'Piauí' },
      { uf: 'RJ', nome: 'Rio de Janeiro' },
      { uf: 'RN', nome: 'Rio Grande do Norte' },
      { uf: 'RS', nome: 'Rio Grande do Sul' },
      { uf: 'RO', nome: 'Rondônia' },
      { uf: 'RR', nome: 'Roraima' },
      { uf: 'SC', nome: 'Santa Catarina' },
      { uf: 'SP', nome: 'São Paulo' },
      { uf: 'SE', nome: 'Sergipe' },
      { uf: 'TO', nome: 'Tocantins' }
    ];
  }
}

export default CepService;
