const Fornecedor = require('../models/Fornecedor');

class FornecedorController {
  // Criar novo fornecedor
  static async criar(req, res) {
    try {
      const dados = req.body;

      // Validar dados
      const erros = Fornecedor.validarDados(dados);
      if (erros.length > 0) {
        return res.status(400).json({
          sucesso: false,
          mensagem: 'Dados inválidos',
          erros: erros
        });
      }

      // Verificar se CNPJ já existe
      const fornecedorExistente = await Fornecedor.buscarPorCNPJ(dados.cnpj);
      if (fornecedorExistente) {
        return res.status(409).json({
          sucesso: false,
          mensagem: 'Fornecedor com esse CNPJ já está cadastrado!'
        });
      }

      // Criar fornecedor
      const novoFornecedor = await Fornecedor.criar(dados);
      
      res.status(201).json({
        sucesso: true,
        mensagem: 'Fornecedor cadastrado com sucesso!',
        dados: novoFornecedor
      });

    } catch (error) {
      console.error('Erro ao criar fornecedor:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Listar todos os fornecedores
  static async listar(req, res) {
    try {
      const fornecedores = await Fornecedor.listarTodos();
      
      res.status(200).json({
        sucesso: true,
        mensagem: 'Fornecedores listados com sucesso',
        dados: fornecedores
      });

    } catch (error) {
      console.error('Erro ao listar fornecedores:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Buscar fornecedor por ID
  static async buscarPorId(req, res) {
    try {
      const { id } = req.params;
      
      const fornecedor = await Fornecedor.buscarPorId(id);
      
      if (!fornecedor) {
        return res.status(404).json({
          sucesso: false,
          mensagem: 'Fornecedor não encontrado'
        });
      }

      res.status(200).json({
        sucesso: true,
        mensagem: 'Fornecedor encontrado',
        dados: fornecedor
      });

    } catch (error) {
      console.error('Erro ao buscar fornecedor:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Atualizar fornecedor
  static async atualizar(req, res) {
    try {
      const { id } = req.params;
      const dados = req.body;

      // Verificar se fornecedor existe
      const fornecedorExistente = await Fornecedor.buscarPorId(id);
      if (!fornecedorExistente) {
        return res.status(404).json({
          sucesso: false,
          mensagem: 'Fornecedor não encontrado'
        });
      }

      // Validar dados
      const erros = Fornecedor.validarDados(dados);
      if (erros.length > 0) {
        return res.status(400).json({
          sucesso: false,
          mensagem: 'Dados inválidos',
          erros: erros
        });
      }

      // Verificar se CNPJ já existe (em outro fornecedor)
      const fornecedorComMesmoCNPJ = await Fornecedor.buscarPorCNPJ(dados.cnpj);
      if (fornecedorComMesmoCNPJ && fornecedorComMesmoCNPJ.id != id) {
        return res.status(409).json({
          sucesso: false,
          mensagem: 'Fornecedor com esse CNPJ já está cadastrado!'
        });
      }

      // Atualizar fornecedor
      const fornecedorAtualizado = await Fornecedor.atualizar(id, dados);
      
      res.status(200).json({
        sucesso: true,
        mensagem: 'Fornecedor atualizado com sucesso!',
        dados: fornecedorAtualizado
      });

    } catch (error) {
      console.error('Erro ao atualizar fornecedor:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Deletar fornecedor
  static async deletar(req, res) {
    try {
      const { id } = req.params;

      // Verificar se fornecedor existe
      const fornecedorExistente = await Fornecedor.buscarPorId(id);
      if (!fornecedorExistente) {
        return res.status(404).json({
          sucesso: false,
          mensagem: 'Fornecedor não encontrado'
        });
      }

      // Deletar fornecedor
      await Fornecedor.deletar(id);
      
      res.status(200).json({
        sucesso: true,
        mensagem: 'Fornecedor deletado com sucesso!'
      });

    } catch (error) {
      console.error('Erro ao deletar fornecedor:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }
}

module.exports = FornecedorController;
