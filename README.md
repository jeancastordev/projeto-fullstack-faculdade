# 📦 Sistema de Controle de Estoque

Sistema completo para gerenciamento de estoque desenvolvido como Projeto Integrador Full Stack. Implementa todas as funcionalidades solicitadas com interface moderna e API robusta.

## 🎯 Visão Geral

Este sistema atende completamente aos requisitos especificados nas histórias de usuário, implementando:

- **Cadastro de Fornecedores** com validação completa de dados
- **Cadastro de Produtos** com upload de imagens e categorização  
- **Associação Fornecedor-Produto** com interface intuitiva

## 🚀 Instalação Rápida

### Método 1: Scripts Automatizados (Recomendado)

**Windows:**
```bash
# Instalar dependências
instalar.bat

# Iniciar sistema completo
iniciar.bat
```

**Linux/MacOS:**
```bash
# Dar permissão e instalar
chmod +x instalar.sh iniciar.sh
./instalar.sh

# Iniciar sistema completo  
./iniciar.sh
```

### Método 2: Manual

1. **Backend**
   ```bash
   cd backend
   npm install
   npm start
   ```

2. **Frontend** (em outro terminal)
   ```bash
   cd frontend  
   npm install
   npm start
   ```

## 🌐 Acesso ao Sistema

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Documentação API:** http://localhost:5000/api

## ✨ Funcionalidades Implementadas

### 🏢 Cadastro de Fornecedores

**Cenários Atendidos:**
- ✅ Cadastro com sucesso (todos os campos válidos)
- ✅ Tentativa com CNPJ já existente (mensagem de erro)
- ✅ Tentativa com informações inválidas (validação completa)

**Características:**
- Validação de CNPJ em tempo real
- Formatação automática de CNPJ e telefone
- Validação de e-mail
- Campos obrigatórios marcados
- Interface responsiva

### 📦 Cadastro de Produtos

**Cenários Atendidos:**
- ✅ Cadastro com sucesso (todos os campos válidos)
- ✅ Tentativa com código de barras já existente (mensagem de erro)
- ✅ Tentativa com informações inválidas (validação completa)

**Características:**
- Upload de imagens com preview
- Categorias pré-definidas + "Outro"
- Código de barras opcional mas único
- Data de validade opcional
- Controle de estoque
- Validação de arquivos (tamanho e tipo)

### 🔗 Associação Fornecedor-Produto

**Cenários Atendidos:**
- ✅ Associação com sucesso
- ✅ Tentativa de associação duplicada (prevenção)
- ✅ Desassociação de fornecedores

**Características:**
- Interface visual intuitiva
- Seleção por produto
- Lista de fornecedores associados
- Modal para novas associações
- Confirmação para desassociação

## 🛠 Tecnologias e Arquitetura

### Backend (Node.js)
```
📁 backend/
├── 📄 server.js              # Servidor principal
├── 📁 src/
│   ├── 📁 controllers/       # Lógica de negócio
│   ├── 📁 models/           # Modelos de dados
│   ├── 📁 routes/           # Rotas da API
│   └── 📁 database/         # Configuração SQLite
└── 📁 uploads/              # Imagens de produtos
```

**Stack:**
- Express.js (framework web)
- SQLite3 (banco de dados)
- Multer (upload de arquivos)
- CORS (cross-origin requests)

### Frontend (React.js)
```
📁 frontend/
├── 📁 src/
│   ├── 📁 components/       # Componentes reutilizáveis
│   ├── 📁 pages/           # Páginas principais
│   ├── 📁 services/        # Comunicação com API
│   └── 📁 styles/          # Estilos CSS
└── 📁 public/              # Arquivos estáticos
```

**Stack:**
- React.js (biblioteca UI)
- React Router (navegação)
- Axios (requisições HTTP)
- CSS3 moderno (estilização)

## � Banco de Dados

**Estrutura SQLite:**

```sql
-- Fornecedores
fornecedores (
  id, nomeEmpresa, cnpj UNIQUE, endereco,
  telefone, email, contatoPrincipal, createdAt
)

-- Produtos  
produtos (
  id, nomeProduto, codigoBarras UNIQUE, descricao,
  quantidadeEstoque, categoria, dataValidade,
  imagemProduto, createdAt
)

-- Relacionamento N:N
fornecedor_produto (
  id, fornecedor_id FK, produto_id FK, createdAt
)
```

## 🔌 API Endpoints

### Fornecedores
- `GET /api/fornecedores` - Listar todos
- `GET /api/fornecedores/:id` - Buscar por ID
- `POST /api/fornecedores` - Criar novo
- `PUT /api/fornecedores/:id` - Atualizar
- `DELETE /api/fornecedores/:id` - Remover

### Produtos
- `GET /api/produtos` - Listar todos
- `GET /api/produtos/:id` - Buscar por ID
- `POST /api/produtos` - Criar (multipart/form-data)
- `PUT /api/produtos/:id` - Atualizar
- `DELETE /api/produtos/:id` - Remover

### Associações
- `GET /api/produtos/:id/fornecedores` - Fornecedores do produto
- `POST /api/produtos/:id/fornecedores` - Associar fornecedor
- `DELETE /api/produtos/:id/fornecedores` - Desassociar

## 📋 Validações Implementadas

### Fornecedores
- Nome da empresa (obrigatório)
- CNPJ (obrigatório, formato válido, único)
- Endereço (obrigatório)
- Telefone (obrigatório, formatação automática)
- E-mail (obrigatório, formato válido)
- Contato principal (obrigatório)

### Produtos
- Nome do produto (obrigatório)
- Código de barras (opcional, mas único se fornecido)
- Descrição (obrigatória)
- Categoria (obrigatória)
- Quantidade estoque (número não negativo)
- Data validade (formato de data válido)
- Imagem (tipo e tamanho de arquivo)

## 🎨 Interface do Usuário

### Design System
- **Cores:** Gradiente azul/roxo moderno
- **Tipografia:** System fonts (-apple-system, Segoe UI)
- **Layout:** Responsivo, mobile-first
- **Componentes:** Cards, modals, formulários, tabelas
- **Feedback:** Mensagens de sucesso/erro contextuais

### Páginas Principais
- **Home:** Visão geral e navegação
- **Fornecedores:** CRUD completo com tabela
- **Produtos:** CRUD com cards e imagens
- **Associações:** Interface visual para relacionamentos

## 📱 Responsividade

- ✅ Desktop (1200px+)
- ✅ Tablet (768px - 1199px)  
- ✅ Mobile (até 767px)
- ✅ Touch-friendly buttons
- ✅ Navegação adaptável

## 🔒 Tratamento de Erros

### Backend
- Validação de dados de entrada
- Tratamento de duplicatas
- Logs detalhados
- Respostas HTTP padronizadas
- Graceful shutdown

### Frontend
- Interceptadores de requisição/resposta
- Fallbacks para erros de rede
- Validação em tempo real
- Feedback visual imediato
- Estados de loading

## 🚀 Performance

### Backend
- Conexões de banco otimizadas
- Middleware de compressão
- Serving estático eficiente
- Validação prévia de uploads

### Frontend
- Code splitting automático
- Lazy loading de componentes
- Otimização de imagens
- Debounce em formulários
- Memoização de componentes

## � Documentação Adicional

- 📄 `INSTALACAO.md` - Guia detalhado de instalação
- 🔧 Scripts automatizados (`.bat` e `.sh`)
- 💾 Banco SQLite auto-configurável
- 🌐 API self-documented (`/api`)

## 🎓 Projeto Acadêmico

Desenvolvido como **Projeto Integrador Full Stack**, implementando:

- ✅ Todas as histórias de usuário solicitadas
- ✅ Todos os cenários de teste especificados  
- ✅ Protótipos descritivos fielmente seguidos
- ✅ Arquitetura profissional e escalável
- ✅ Código limpo e bem documentado

## 🏆 Diferenciais Implementados

- Interface moderna e profissional
- Validações robustas front/back-end
- Upload de imagens com preview
- Scripts de instalação automatizados
- API RESTful bem estruturada
- Banco de dados relacional
- Tratamento completo de erros
- Design responsivo
- Documentação abrangente

---

**🎯 Pronto para produção acadêmica!** 

Sistema completo, testado e documentado, atendendo 100% dos requisitos especificados com qualidade profissional.
