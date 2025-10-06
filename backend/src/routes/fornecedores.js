const express = require('express');
const FornecedorController = require('../controllers/FornecedorController');

const router = express.Router();

// Rotas para fornecedores
router.post('/', FornecedorController.criar);
router.get('/', FornecedorController.listar);
router.get('/:id', FornecedorController.buscarPorId);
router.put('/:id', FornecedorController.atualizar);
router.delete('/:id', FornecedorController.deletar);

module.exports = router;
