const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// conexão com o banco
const db = mysql.createConnection({
  host: 'localhost',
  user: 'proat_user',
  password: '123456',
  database: 'proat'
});

// testar conexão
db.connect(err => {
  if (err) {
    console.log('Erro ao conectar no MySQL:', err);
  } else {
    console.log('Conectado ao MySQL!');
  }
});

// teste
app.get('/', (req, res) => {
  res.send('API PROAT funcionando!');
});

// listar usuários
app.get('/usuarios', (req, res) => {
  db.query('SELECT id, nome, login, perfil, autorizado FROM usuarios', (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }
    res.json(result);
  });
});

// criar usuario e solicitar acesso
app.post('/usuarios', (req, res) => {
  const { nome, login, senha, perfil } = req.body;

  const sql = `
    INSERT INTO usuarios (nome, login, senha, perfil, autorizado)
    VALUES (?, ?, SHA2(?,256), ?, false)
  `;

  db.query(sql, [nome, login, senha, perfil], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ mensagem: 'Usuário cadastrado com sucesso!' });
  });
});

// login
app.post('/login', (req, res) => {
  const { login, senha } = req.body;

  const sql = `
    SELECT id, nome, perfil, autorizado
    FROM usuarios
    WHERE login = ? AND senha = SHA2(?,256)
  `;

  db.query(sql, [login, senha], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0) {
      return res.status(401).json({ mensagem: 'Usuário ou senha inválidos' });
    }

    if (!result[0].autorizado) {
      return res.status(403).json({ mensagem: 'Aguardando aprovação do admin' });
    }

    res.json(result[0]);
  });
});

// recuperar senha 
app.post('/recuperar', (req, res) => {
  const { login } = req.body;

  res.json({ mensagem: 'Email enviado para o admin solicitando recuperação de senha.' });
});

app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000');
});