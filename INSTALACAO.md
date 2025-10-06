# Scripts de Instalação e Execução

## Instalação das Dependências

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

## Execução do Projeto

### 1. Iniciar o Backend
Abra um terminal no diretório `backend` e execute:
```bash
npm start
```
O servidor será iniciado na porta 5000: http://localhost:5000

### 2. Iniciar o Frontend
Abra outro terminal no diretório `frontend` e execute:
```bash
npm start
```
O aplicativo React será iniciado na porta 3000: http://localhost:3000

## Scripts Disponíveis

### Backend
- `npm start` - Inicia o servidor em modo produção
- `npm run dev` - Inicia o servidor em modo desenvolvimento (com nodemon)

### Frontend  
- `npm start` - Inicia o desenvolvimento
- `npm run build` - Cria build de produção
- `npm test` - Executa os testes
- `npm run eject` - Ejeta as configurações (irreversível)

## Estrutura de URLs

### API (Backend - Porta 5000)
- `GET /api` - Documentação da API
- `GET /api/test` - Teste de conexão
- `GET /api/fornecedores` - Listar fornecedores
- `POST /api/fornecedores` - Criar fornecedor
- `PUT /api/fornecedores/:id` - Atualizar fornecedor
- `DELETE /api/fornecedores/:id` - Deletar fornecedor
- `GET /api/produtos` - Listar produtos
- `POST /api/produtos` - Criar produto (com upload)
- `PUT /api/produtos/:id` - Atualizar produto
- `DELETE /api/produtos/:id` - Deletar produto
- `GET /api/produtos/:id/fornecedores` - Fornecedores do produto
- `POST /api/produtos/:id/fornecedores` - Associar fornecedor
- `DELETE /api/produtos/:id/fornecedores` - Desassociar fornecedor

### Frontend (Porta 3000)
- `/` - Página inicial
- `/fornecedores` - Gerenciar fornecedores
- `/produtos` - Gerenciar produtos
- `/associacoes` - Gerenciar associações

## Banco de Dados

O sistema usa SQLite3 com as seguintes tabelas:
- `fornecedores` - Dados dos fornecedores
- `produtos` - Dados dos produtos
- `fornecedor_produto` - Relacionamento N:N entre fornecedores e produtos

O banco de dados será criado automaticamente na primeira execução.

## Upload de Arquivos

Imagens de produtos são salvas na pasta `backend/uploads/` e servidas estaticamente pela API.
