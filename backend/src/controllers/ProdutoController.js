const Produto = require('../models/Produto');
const path = require('path');
const fs = require('fs');

class ProdutoController {
  // Criar novo produto
  static async criar(req, res) {
    try {
      const dados = req.body;

      // Se há upload de imagem
      if (req.file) {
        dados.imagemProduto = req.file.filename;
      }

      // Validar dados
      const erros = Produto.validarDados(dados);
      if (erros.length > 0) {
        // Se há arquivo enviado, deletar em caso de erro
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        
        return res.status(400).json({
          sucesso: false,
          mensagem: 'Dados inválidos',
          erros: erros
        });
      }

      // Verificar se código de barras já existe (se fornecido)
      if (dados.codigoBarras) {
        const produtoExistente = await Produto.buscarPorCodigoBarras(dados.codigoBarras);
        if (produtoExistente) {
          // Se há arquivo enviado, deletar em caso de erro
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          
          return res.status(409).json({
            sucesso: false,
            mensagem: 'Produto com este código de barras já está cadastrado!'
          });
        }
      }

      // Criar produto
      const novoProduto = await Produto.criar(dados);
      
      res.status(201).json({
        sucesso: true,
        mensagem: 'Produto cadastrado com sucesso!',
        dados: novoProduto
      });

    } catch (error) {
      // Se há arquivo enviado, deletar em caso de erro
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      
      console.error('Erro ao criar produto:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Listar todos os produtos
  static async listar(req, res) {
    try {
      const { categoria } = req.query;
      
      let produtos;
      if (categoria) {
        produtos = await Produto.listarPorCategoria(categoria);
      } else {
        produtos = await Produto.listarTodos();
      }
      
      res.status(200).json({
        sucesso: true,
        mensagem: 'Produtos listados com sucesso',
        dados: produtos
      });

    } catch (error) {
      console.error('Erro ao listar produtos:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Buscar produto por ID
  static async buscarPorId(req, res) {
    try {
      const { id } = req.params;
      
      const produto = await Produto.buscarPorId(id);
      
      if (!produto) {
        return res.status(404).json({
          sucesso: false,
          mensagem: 'Produto não encontrado'
        });
      }

      res.status(200).json({
        sucesso: true,
        mensagem: 'Produto encontrado',
        dados: produto
      });

    } catch (error) {
      console.error('Erro ao buscar produto:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Atualizar produto
  static async atualizar(req, res) {
    try {
      const { id } = req.params;
      const dados = req.body;

      // Verificar se produto existe
      const produtoExistente = await Produto.buscarPorId(id);
      if (!produtoExistente) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        
        return res.status(404).json({
          sucesso: false,
          mensagem: 'Produto não encontrado'
        });
      }

      // Se há upload de nova imagem
      if (req.file) {
        // Deletar imagem anterior se existir
        if (produtoExistente.imagemProduto) {
          const imagemAnterior = path.join(__dirname, '../../uploads', produtoExistente.imagemProduto);
          if (fs.existsSync(imagemAnterior)) {
            fs.unlinkSync(imagemAnterior);
          }
        }
        dados.imagemProduto = req.file.filename;
      } else {
        // Manter imagem atual
        dados.imagemProduto = produtoExistente.imagemProduto;
      }

      // Validar dados
      const erros = Produto.validarDados(dados);
      if (erros.length > 0) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        
        return res.status(400).json({
          sucesso: false,
          mensagem: 'Dados inválidos',
          erros: erros
        });
      }

      // Verificar se código de barras já existe (em outro produto)
      if (dados.codigoBarras) {
        const produtoComMesmoCodigoBarras = await Produto.buscarPorCodigoBarras(dados.codigoBarras);
        if (produtoComMesmoCodigoBarras && produtoComMesmoCodigoBarras.id != id) {
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          
          return res.status(409).json({
            sucesso: false,
            mensagem: 'Produto com este código de barras já está cadastrado!'
          });
        }
      }

      // Atualizar produto
      const produtoAtualizado = await Produto.atualizar(id, dados);
      
      res.status(200).json({
        sucesso: true,
        mensagem: 'Produto atualizado com sucesso!',
        dados: produtoAtualizado
      });

    } catch (error) {
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      
      console.error('Erro ao atualizar produto:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Deletar produto
  static async deletar(req, res) {
    try {
      const { id } = req.params;

      // Verificar se produto existe
      const produtoExistente = await Produto.buscarPorId(id);
      if (!produtoExistente) {
        return res.status(404).json({
          sucesso: false,
          mensagem: 'Produto não encontrado'
        });
      }

      // Deletar imagem se existir
      if (produtoExistente.imagemProduto) {
        const caminhoImagem = path.join(__dirname, '../../uploads', produtoExistente.imagemProduto);
        if (fs.existsSync(caminhoImagem)) {
          fs.unlinkSync(caminhoImagem);
        }
      }

      // Deletar produto
      await Produto.deletar(id);
      
      res.status(200).json({
        sucesso: true,
        mensagem: 'Produto deletado com sucesso!'
      });

    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Buscar fornecedores do produto
  static async buscarFornecedores(req, res) {
    try {
      const { id } = req.params;

      // Verificar se produto existe
      const produto = await Produto.buscarPorId(id);
      if (!produto) {
        return res.status(404).json({
          sucesso: false,
          mensagem: 'Produto não encontrado'
        });
      }

      const fornecedores = await Produto.buscarFornecedores(id);
      
      res.status(200).json({
        sucesso: true,
        mensagem: 'Fornecedores do produto listados com sucesso',
        dados: {
          produto: produto,
          fornecedores: fornecedores
        }
      });

    } catch (error) {
      console.error('Erro ao buscar fornecedores do produto:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Associar fornecedor ao produto
  static async associarFornecedor(req, res) {
    try {
      const { id } = req.params; // ID do produto
      const { fornecedorId } = req.body;

      if (!fornecedorId) {
        return res.status(400).json({
          sucesso: false,
          mensagem: 'ID do fornecedor é obrigatório'
        });
      }

      // Verificar se produto existe
      const produto = await Produto.buscarPorId(id);
      if (!produto) {
        return res.status(404).json({
          sucesso: false,
          mensagem: 'Produto não encontrado'
        });
      }

      // Associar fornecedor
      await Produto.associarFornecedor(id, fornecedorId);
      
      res.status(200).json({
        sucesso: true,
        mensagem: 'Fornecedor associado com sucesso ao produto!'
      });

    } catch (error) {
      console.error('Erro ao associar fornecedor:', error);
      
      if (error.message.includes('já está associado')) {
        return res.status(409).json({
          sucesso: false,
          mensagem: error.message
        });
      }
      
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }

  // Desassociar fornecedor do produto
  static async desassociarFornecedor(req, res) {
    try {
      const { id } = req.params; // ID do produto
      const { fornecedorId } = req.body;

      if (!fornecedorId) {
        return res.status(400).json({
          sucesso: false,
          mensagem: 'ID do fornecedor é obrigatório'
        });
      }

      // Verificar se produto existe
      const produto = await Produto.buscarPorId(id);
      if (!produto) {
        return res.status(404).json({
          sucesso: false,
          mensagem: 'Produto não encontrado'
        });
      }

      // Desassociar fornecedor
      const resultado = await Produto.desassociarFornecedor(id, fornecedorId);
      
      if (resultado.changes === 0) {
        return res.status(404).json({
          sucesso: false,
          mensagem: 'Associação não encontrada'
        });
      }
      
      res.status(200).json({
        sucesso: true,
        mensagem: 'Fornecedor desassociado com sucesso!'
      });

    } catch (error) {
      console.error('Erro ao desassociar fornecedor:', error);
      res.status(500).json({
        sucesso: false,
        mensagem: 'Erro interno do servidor',
        erro: error.message
      });
    }
  }
}

module.exports = ProdutoController;
