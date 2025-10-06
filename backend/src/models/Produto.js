const database = require('../database/database');

class Produto {
  constructor(nomeProduto, codigoBarras, descricao, quantidadeEstoque, categoria, dataValidade, imagemProduto) {
    this.nomeProduto = nomeProduto;
    this.codigoBarras = codigoBarras;
    this.descricao = descricao;
    this.quantidadeEstoque = quantidadeEstoque || 0;
    this.categoria = categoria;
    this.dataValidade = dataValidade;
    this.imagemProduto = imagemProduto;
  }

  // Validar dados do produto
  static validarDados(dados) {
    const erros = [];

    if (!dados.nomeProduto || dados.nomeProduto.trim() === '') {
      erros.push('Nome do produto é obrigatório');
    }

    if (!dados.descricao || dados.descricao.trim() === '') {
      erros.push('Descrição é obrigatória');
    }

    if (!dados.categoria || dados.categoria.trim() === '') {
      erros.push('Categoria é obrigatória');
    }

    if (dados.quantidadeEstoque && (isNaN(dados.quantidadeEstoque) || dados.quantidadeEstoque < 0)) {
      erros.push('Quantidade em estoque deve ser um número não negativo');
    }

    if (dados.dataValidade && !this.validarData(dados.dataValidade)) {
      erros.push('Data de validade inválida');
    }

    return erros;
  }

  // Validação de data
  static validarData(data) {
    if (!data) return true; // Data é opcional
    const dataObj = new Date(data);
    return !isNaN(dataObj.getTime());
  }

  // Criar novo produto
  static criar(dados) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = `
        INSERT INTO produtos (nomeProduto, codigoBarras, descricao, quantidadeEstoque, categoria, dataValidade, imagemProduto)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      
      db.run(sql, [
        dados.nomeProduto,
        dados.codigoBarras || null,
        dados.descricao,
        dados.quantidadeEstoque || 0,
        dados.categoria,
        dados.dataValidade || null,
        dados.imagemProduto || null
      ], function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed: produtos.codigoBarras')) {
            reject(new Error('Produto com este código de barras já está cadastrado!'));
          } else {
            reject(err);
          }
        } else {
          resolve({ id: this.lastID, ...dados });
        }
      });
    });
  }

  // Buscar produto por código de barras
  static buscarPorCodigoBarras(codigoBarras) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'SELECT * FROM produtos WHERE codigoBarras = ?';
      
      db.get(sql, [codigoBarras], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  // Listar todos os produtos
  static listarTodos() {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'SELECT * FROM produtos ORDER BY nomeProduto';
      
      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Buscar produto por ID
  static buscarPorId(id) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'SELECT * FROM produtos WHERE id = ?';
      
      db.get(sql, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  // Listar produtos por categoria
  static listarPorCategoria(categoria) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'SELECT * FROM produtos WHERE categoria = ? ORDER BY nomeProduto';
      
      db.all(sql, [categoria], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Atualizar produto
  static atualizar(id, dados) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = `
        UPDATE produtos 
        SET nomeProduto = ?, codigoBarras = ?, descricao = ?, quantidadeEstoque = ?, categoria = ?, dataValidade = ?, imagemProduto = ?
        WHERE id = ?
      `;
      
      db.run(sql, [
        dados.nomeProduto,
        dados.codigoBarras || null,
        dados.descricao,
        dados.quantidadeEstoque || 0,
        dados.categoria,
        dados.dataValidade || null,
        dados.imagemProduto || null,
        id
      ], function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed: produtos.codigoBarras')) {
            reject(new Error('Produto com este código de barras já está cadastrado!'));
          } else {
            reject(err);
          }
        } else {
          resolve({ id, ...dados });
        }
      });
    });
  }

  // Deletar produto
  static deletar(id) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'DELETE FROM produtos WHERE id = ?';
      
      db.run(sql, [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ deletedID: id, changes: this.changes });
        }
      });
    });
  }

  // Buscar fornecedores de um produto
  static buscarFornecedores(produtoId) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = `
        SELECT f.* FROM fornecedores f
        INNER JOIN fornecedor_produto fp ON f.id = fp.fornecedor_id
        WHERE fp.produto_id = ?
        ORDER BY f.nomeEmpresa
      `;
      
      db.all(sql, [produtoId], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Associar fornecedor ao produto
  static associarFornecedor(produtoId, fornecedorId) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'INSERT INTO fornecedor_produto (produto_id, fornecedor_id) VALUES (?, ?)';
      
      db.run(sql, [produtoId, fornecedorId], function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            reject(new Error('Fornecedor já está associado a este produto!'));
          } else {
            reject(err);
          }
        } else {
          resolve({ id: this.lastID, produtoId, fornecedorId });
        }
      });
    });
  }

  // Desassociar fornecedor do produto
  static desassociarFornecedor(produtoId, fornecedorId) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'DELETE FROM fornecedor_produto WHERE produto_id = ? AND fornecedor_id = ?';
      
      db.run(sql, [produtoId, fornecedorId], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ changes: this.changes });
        }
      });
    });
  }
}

module.exports = Produto;
