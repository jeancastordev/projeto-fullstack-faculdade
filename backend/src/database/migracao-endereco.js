const sqlite3 = require('sqlite3').verbose();
const path = require('path');

/**
 * Script de migração para adicionar campos de endereço detalhados
 * Este script migra a estrutura atual para incluir CEP, logradouro, etc.
 */
class MigracaoEndereco {
  constructor() {
    this.dbPath = path.join(__dirname, '../../database.sqlite');
  }

  async executar() {
    return new Promise((resolve, reject) => {
      const db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          console.error('Erro ao conectar com o banco:', err.message);
          reject(err);
          return;
        }

        console.log('🔄 Iniciando migração da estrutura de endereços...');
        
        // Verificar se as colunas já existem
        db.all("PRAGMA table_info(fornecedores)", (err, columns) => {
          if (err) {
            console.error('Erro ao verificar estrutura da tabela:', err.message);
            reject(err);
            return;
          }

          const columnNames = columns.map(col => col.name);
          const novasColunasNecessarias = [
            'cep', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade', 'estado'
          ];

          const colunasParaAdicionar = novasColunasNecessarias.filter(
            coluna => !columnNames.includes(coluna)
          );

          if (colunasParaAdicionar.length === 0) {
            console.log('✅ Migração já foi executada anteriormente.');
            db.close();
            resolve();
            return;
          }

          // Executar migração
          this.executarMigracao(db, colunasParaAdicionar)
            .then(() => {
              console.log('✅ Migração concluída com sucesso!');
              db.close();
              resolve();
            })
            .catch((error) => {
              console.error('❌ Erro durante a migração:', error.message);
              db.close();
              reject(error);
            });
        });
      });
    });
  }

  async executarMigracao(db, colunasParaAdicionar) {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        // Iniciar transação
        db.run("BEGIN TRANSACTION");

        try {
          // Adicionar novas colunas
          const adicionarColunas = [
            "ALTER TABLE fornecedores ADD COLUMN cep TEXT",
            "ALTER TABLE fornecedores ADD COLUMN logradouro TEXT",
            "ALTER TABLE fornecedores ADD COLUMN numero TEXT",
            "ALTER TABLE fornecedores ADD COLUMN complemento TEXT",
            "ALTER TABLE fornecedores ADD COLUMN bairro TEXT",
            "ALTER TABLE fornecedores ADD COLUMN cidade TEXT",
            "ALTER TABLE fornecedores ADD COLUMN estado TEXT"
          ];

          let executados = 0;
          const total = adicionarColunas.length;

          adicionarColunas.forEach((sql, index) => {
            const nomeColuna = sql.split('ADD COLUMN ')[1].split(' ')[0];
            
            if (colunasParaAdicionar.includes(nomeColuna)) {
              db.run(sql, (err) => {
                if (err) {
                  console.error(`Erro ao adicionar coluna ${nomeColuna}:`, err.message);
                  db.run("ROLLBACK");
                  reject(err);
                  return;
                }

                console.log(`✓ Coluna '${nomeColuna}' adicionada com sucesso`);
                executados++;

                if (executados === colunasParaAdicionar.length) {
                  // Migrar dados existentes
                  this.migrarDadosExistentes(db)
                    .then(() => {
                      db.run("COMMIT", (err) => {
                        if (err) {
                          reject(err);
                        } else {
                          resolve();
                        }
                      });
                    })
                    .catch((error) => {
                      db.run("ROLLBACK");
                      reject(error);
                    });
                }
              });
            } else {
              executados++;
              if (executados === total) {
                this.migrarDadosExistentes(db)
                  .then(() => {
                    db.run("COMMIT", (err) => {
                      if (err) {
                        reject(err);
                      } else {
                        resolve();
                      }
                    });
                  })
                  .catch((error) => {
                    db.run("ROLLBACK");
                    reject(error);
                  });
              }
            }
          });

        } catch (error) {
          db.run("ROLLBACK");
          reject(error);
        }
      });
    });
  }

  async migrarDadosExistentes(db) {
    return new Promise((resolve, reject) => {
      // Buscar fornecedores que ainda têm o campo endereco preenchido
      db.all("SELECT id, endereco FROM fornecedores WHERE endereco IS NOT NULL AND endereco != '' AND (logradouro IS NULL OR logradouro = '')", (err, fornecedores) => {
        if (err) {
          reject(err);
          return;
        }

        if (fornecedores.length === 0) {
          console.log('✓ Nenhum dado necessita migração');
          resolve();
          return;
        }

        console.log(`📦 Migrando dados de ${fornecedores.length} fornecedores...`);

        let processados = 0;
        fornecedores.forEach((fornecedor) => {
          // Tentar extrair informações básicas do endereço antigo
          const enderecoAntigo = fornecedor.endereco;
          const dadosExtraidos = this.extrairDadosEndereco(enderecoAntigo);

          const sql = `
            UPDATE fornecedores 
            SET logradouro = ?, numero = ?, bairro = ?, cidade = ?, estado = ?
            WHERE id = ?
          `;

          db.run(sql, [
            dadosExtraidos.logradouro,
            dadosExtraidos.numero,
            dadosExtraidos.bairro,
            dadosExtraidos.cidade,
            dadosExtraidos.estado,
            fornecedor.id
          ], (err) => {
            if (err) {
              console.error(`Erro ao migrar fornecedor ${fornecedor.id}:`, err.message);
            } else {
              console.log(`✓ Fornecedor ${fornecedor.id} migrado`);
            }

            processados++;
            if (processados === fornecedores.length) {
              resolve();
            }
          });
        });
      });
    });
  }

  extrairDadosEndereco(endereco) {
    // Lógica simples para tentar extrair dados do endereço antigo
    // Esta é uma abordagem básica - os dados reais precisarão ser revisados manualmente
    const partes = endereco.split(',').map(p => p.trim());
    
    return {
      logradouro: partes[0] || endereco,
      numero: 'S/N', // Será necessário preencher manualmente
      bairro: partes[1] || 'A definir',
      cidade: partes[partes.length - 2] || 'A definir',
      estado: partes[partes.length - 1] || 'A definir'
    };
  }
}

// Executar migração se chamado diretamente
if (require.main === module) {
  const migracao = new MigracaoEndereco();
  migracao.executar()
    .then(() => {
      console.log('🎉 Migração finalizada!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Falha na migração:', error.message);
      process.exit(1);
    });
}

module.exports = MigracaoEndereco;
