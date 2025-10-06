const express = require('express');
const multer = require('multer');
const path = require('path');
const ProdutoController = require('../controllers/ProdutoController');

const router = express.Router();

// Configuração do multer para upload de imagens
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: function (req, file, cb) {
    // Gerar nome único para o arquivo
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, 'produto-' + uniqueSuffix + extension);
  }
});

// Filtro para aceitar apenas imagens
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Apenas arquivos de imagem são permitidos!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limite
  }
});

// Rotas para produtos
router.post('/', upload.single('imagemProduto'), ProdutoController.criar);
router.get('/', ProdutoController.listar);
router.get('/:id', ProdutoController.buscarPorId);
router.put('/:id', upload.single('imagemProduto'), ProdutoController.atualizar);
router.delete('/:id', ProdutoController.deletar);

// Rotas para associação de fornecedores
router.get('/:id/fornecedores', ProdutoController.buscarFornecedores);
router.post('/:id/fornecedores', ProdutoController.associarFornecedor);
router.delete('/:id/fornecedores', ProdutoController.desassociarFornecedor);

module.exports = router;
