const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const database = require('./src/database/database');

// Importar rotas
const fornecedoresRoutes = require('./src/routes/fornecedores');
const produtosRoutes = require('./src/routes/produtos');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Servir arquivos estáticos (imagens de produtos)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rotas da API
app.use('/api/fornecedores', fornecedoresRoutes);
app.use('/api/produtos', produtosRoutes);

// Rota de teste
app.get('/api/test', (req, res) => {
  res.json({
    sucesso: true,
    mensagem: 'API do Sistema de Estoque funcionando!',
    timestamp: new Date().toISOString()
  });
});

// Rota para servir informações da API
app.get('/api', (req, res) => {
  res.json({
    nome: 'Sistema de Controle de Estoque API',
    versao: '1.0.0',
    endpoints: {
      fornecedores: {
        'GET /api/fornecedores': 'Listar todos os fornecedores',
        'GET /api/fornecedores/:id': 'Buscar fornecedor por ID',
        'POST /api/fornecedores': 'Criar novo fornecedor',
        'PUT /api/fornecedores/:id': 'Atualizar fornecedor',
        'DELETE /api/fornecedores/:id': 'Deletar fornecedor'
      },
      produtos: {
        'GET /api/produtos': 'Listar todos os produtos',
        'GET /api/produtos/:id': 'Buscar produto por ID',
        'POST /api/produtos': 'Criar novo produto (com upload de imagem)',
        'PUT /api/produtos/:id': 'Atualizar produto',
        'DELETE /api/produtos/:id': 'Deletar produto',
        'GET /api/produtos/:id/fornecedores': 'Listar fornecedores do produto',
        'POST /api/produtos/:id/fornecedores': 'Associar fornecedor ao produto',
        'DELETE /api/produtos/:id/fornecedores': 'Desassociar fornecedor do produto'
      }
    }
  });
});

// Middleware para tratar erros de upload
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        sucesso: false,
        mensagem: 'Arquivo muito grande! Tamanho máximo: 5MB'
      });
    }
  }
  
  if (error.message === 'Apenas arquivos de imagem são permitidos!') {
    return res.status(400).json({
      sucesso: false,
      mensagem: error.message
    });
  }
  
  next(error);
});

// Middleware para rotas não encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    sucesso: false,
    mensagem: 'Rota não encontrada'
  });
});

// Middleware global para tratamento de erros
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({
    sucesso: false,
    mensagem: 'Erro interno do servidor',
    erro: process.env.NODE_ENV === 'development' ? err.message : 'Erro interno'
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║              SISTEMA DE CONTROLE DE ESTOQUE             ║
║                                                          ║
║  🚀 Servidor rodando na porta: ${PORT}                        ║
║  🌐 URL da API: http://localhost:${PORT}/api                ║
║  📚 Documentação: http://localhost:${PORT}/api             ║
║  🖼️  Imagens: http://localhost:${PORT}/uploads              ║
║                                                          ║
║  📁 Endpoints disponíveis:                               ║
║     • /api/fornecedores                                  ║
║     • /api/produtos                                      ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🔄 Encerrando servidor...');
  try {
    await database.close();
    console.log('✅ Servidor encerrado com sucesso!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao encerrar servidor:', error);
    process.exit(1);
  }
});

module.exports = app;
