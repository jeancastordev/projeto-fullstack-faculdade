const database = require('../database/database');

class Fornecedor {
  constructor(nomeEmpresa, cnpj, cep, logradouro, numero, complemento, bairro, cidade, estado, telefone, email, contatoPrincipal) {
    this.nomeEmpresa = nomeEmpresa;
    this.cnpj = cnpj;
    this.cep = cep;
    this.logradouro = logradouro;
    this.numero = numero;
    this.complemento = complemento;
    this.bairro = bairro;
    this.cidade = cidade;
    this.estado = estado;
    this.telefone = telefone;
    this.email = email;
    this.contatoPrincipal = contatoPrincipal;
  }

  // Validar dados do fornecedor
  static validarDados(dados) {
    const erros = [];

    if (!dados.nomeEmpresa || dados.nomeEmpresa.trim() === '') {
      erros.push('Nome da empresa é obrigatório');
    }

    if (!dados.cnpj || dados.cnpj.trim() === '') {
      erros.push('CNPJ é obrigatório');
    } else if (!this.validarCNPJ(dados.cnpj)) {
      erros.push('CNPJ inválido');
    }

    // Validação de endereço
    if (!dados.cep || dados.cep.trim() === '') {
      erros.push('CEP é obrigatório');
    } else if (!this.validarCEP(dados.cep)) {
      erros.push('CEP inválido');
    }

    if (!dados.logradouro || dados.logradouro.trim() === '') {
      erros.push('Logradouro é obrigatório');
    }

    if (!dados.numero || dados.numero.trim() === '') {
      erros.push('Número é obrigatório');
    }

    if (!dados.bairro || dados.bairro.trim() === '') {
      erros.push('Bairro é obrigatório');
    }

    if (!dados.cidade || dados.cidade.trim() === '') {
      erros.push('Cidade é obrigatória');
    }

    if (!dados.estado || dados.estado.trim() === '') {
      erros.push('Estado é obrigatório');
    }

    if (!dados.telefone || dados.telefone.trim() === '') {
      erros.push('Telefone é obrigatório');
    }

    if (!dados.email || dados.email.trim() === '') {
      erros.push('E-mail é obrigatório');
    } else if (!this.validarEmail(dados.email)) {
      erros.push('E-mail inválido');
    }

    if (!dados.contatoPrincipal || dados.contatoPrincipal.trim() === '') {
      erros.push('Contato principal é obrigatório');
    }

    return erros;
  }

  // Validação simples de CNPJ
  static validarCNPJ(cnpj) {
    const cnpjLimpo = cnpj.replace(/\D/g, '');
    return cnpjLimpo.length === 14;
  }

  // Validação de CEP
  static validarCEP(cep) {
    const cepLimpo = cep.replace(/\D/g, '');
    return cepLimpo.length === 8;
  }

  // Validação simples de email
  static validarEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Criar novo fornecedor
  static criar(dados) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = `
        INSERT INTO fornecedores (nomeEmpresa, cnpj, cep, logradouro, numero, complemento, bairro, cidade, estado, telefone, email, contatoPrincipal)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      db.run(sql, [
        dados.nomeEmpresa,
        dados.cnpj,
        dados.cep,
        dados.logradouro,
        dados.numero,
        dados.complemento || '',
        dados.bairro,
        dados.cidade,
        dados.estado,
        dados.telefone,
        dados.email,
        dados.contatoPrincipal
      ], function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed: fornecedores.cnpj')) {
            reject(new Error('Fornecedor com esse CNPJ já está cadastrado!'));
          } else {
            reject(err);
          }
        } else {
          resolve({ id: this.lastID, ...dados });
        }
      });
    });
  }

  // Buscar fornecedor por CNPJ
  static buscarPorCNPJ(cnpj) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'SELECT * FROM fornecedores WHERE cnpj = ?';
      
      db.get(sql, [cnpj], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  // Listar todos os fornecedores
  static listarTodos() {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'SELECT * FROM fornecedores ORDER BY nomeEmpresa';
      
      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Buscar fornecedor por ID
  static buscarPorId(id) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'SELECT * FROM fornecedores WHERE id = ?';
      
      db.get(sql, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  // Atualizar fornecedor
  static atualizar(id, dados) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = `
        UPDATE fornecedores 
        SET nomeEmpresa = ?, cnpj = ?, cep = ?, logradouro = ?, numero = ?, complemento = ?, bairro = ?, cidade = ?, estado = ?, telefone = ?, email = ?, contatoPrincipal = ?
        WHERE id = ?
      `;
      
      db.run(sql, [
        dados.nomeEmpresa,
        dados.cnpj,
        dados.cep,
        dados.logradouro,
        dados.numero,
        dados.complemento || '',
        dados.bairro,
        dados.cidade,
        dados.estado,
        dados.telefone,
        dados.email,
        dados.contatoPrincipal,
        id
      ], function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed: fornecedores.cnpj')) {
            reject(new Error('Fornecedor com esse CNPJ já está cadastrado!'));
          } else {
            reject(err);
          }
        } else {
          resolve({ id, ...dados });
        }
      });
    });
  }

  // Deletar fornecedor
  static deletar(id) {
    return new Promise((resolve, reject) => {
      const db = database.getDb();
      const sql = 'DELETE FROM fornecedores WHERE id = ?';
      
      db.run(sql, [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ deletedID: id, changes: this.changes });
        }
      });
    });
  }
}

module.exports = Fornecedor;
