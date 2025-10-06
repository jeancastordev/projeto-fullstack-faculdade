const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
  constructor() {
    this.db = null;
    this.init();
  }

  init() {
    const dbPath = path.join(__dirname, '../../database.sqlite');
    
    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Erro ao conectar com o banco de dados:', err.message);
      } else {
        console.log('Conectado ao banco de dados SQLite.');
        this.createTables();
      }
    });
  }

  createTables() {
    // Tabela de Fornecedores
    const createFornecedoresTable = `
      CREATE TABLE IF NOT EXISTS fornecedores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nomeEmpresa TEXT NOT NULL,
        cnpj TEXT UNIQUE NOT NULL,
        endereco TEXT NOT NULL,
        telefone TEXT NOT NULL,
        email TEXT NOT NULL,
        contatoPrincipal TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Tabela de Produtos
    const createProdutosTable = `
      CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nomeProduto TEXT NOT NULL,
        codigoBarras TEXT UNIQUE,
        descricao TEXT NOT NULL,
        quantidadeEstoque INTEGER DEFAULT 0,
        categoria TEXT NOT NULL,
        dataValidade DATE,
        imagemProduto TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Tabela de relacionamento Fornecedor-Produto
    const createFornecedorProdutoTable = `
      CREATE TABLE IF NOT EXISTS fornecedor_produto (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fornecedor_id INTEGER NOT NULL,
        produto_id INTEGER NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (fornecedor_id) REFERENCES fornecedores (id) ON DELETE CASCADE,
        FOREIGN KEY (produto_id) REFERENCES produtos (id) ON DELETE CASCADE,
        UNIQUE(fornecedor_id, produto_id)
      )
    `;

    this.db.run(createFornecedoresTable, (err) => {
      if (err) {
        console.error('Erro ao criar tabela fornecedores:', err.message);
      } else {
        console.log('Tabela fornecedores criada/verificada com sucesso.');
      }
    });

    this.db.run(createProdutosTable, (err) => {
      if (err) {
        console.error('Erro ao criar tabela produtos:', err.message);
      } else {
        console.log('Tabela produtos criada/verificada com sucesso.');
      }
    });

    this.db.run(createFornecedorProdutoTable, (err) => {
      if (err) {
        console.error('Erro ao criar tabela fornecedor_produto:', err.message);
      } else {
        console.log('Tabela fornecedor_produto criada/verificada com sucesso.');
      }
    });
  }

  getDb() {
    return this.db;
  }

  close() {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Conexão com o banco de dados fechada.');
          resolve();
        }
      });
    });
  }
}

module.exports = new Database();
