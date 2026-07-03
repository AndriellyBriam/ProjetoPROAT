const express = require('express');       // Framework para criar o servidor web e as rotas da API
const mysql = require('mysql2');          // Driver para conectar e enviar comandos SQL ao banco MySQL/MariaDB
const cors = require('cors');             // Permite que o front-end (rodando em outra porta) acesse essa API
const nodemailer = require('nodemailer'); // Biblioteca para enviar e-mails (usada nas notificações de cadastro)
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) console.error('Erro ao conectar ao MySQL:', err);
    else console.log('Conectado com sucesso ao banco de dados MySQL!');
});

const transportador = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// -------------------------------------------------------
// ROTAS DE USUÁRIOS E PERMISSÕES
// -------------------------------------------------------

app.post('/api/login', (req, res) => {
    const { email, senha } = req.body;

    if (!email || !senha) return res.status(400).json({ mensagem: 'Campos obrigatórios.' });

    db.query('SELECT id, nome, email, role, status FROM usuarios WHERE email = ? AND senha = ?', [email, senha], (err, results) => {
        if (err) return res.status(500).json({ mensagem: 'Erro interno no servidor.' });

        if (results.length > 0) {
            const usuario = results[0];

            if (usuario.status === 'pendente') return res.status(403).json({ mensagem: 'Acesso pendente de aprovação.' });
            if (usuario.status === 'recusado') return res.status(403).json({ mensagem: 'Acesso recusado.' });

            return res.status(200).json({ sucesso: true, nome: usuario.nome, role: usuario.role });
        } else {
            return res.status(401).json({ mensagem: 'E-mail ou senha incorretos.' });
        }
    });
});

app.post('/api/registrar', (req, res) => {
    const { nome, email } = req.body;

    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let senhaGerada = '';
    for (let i = 0; i < 6; i++) senhaGerada += caracteres.charAt(Math.floor(Math.random() * caracteres.length));

    db.query('INSERT INTO usuarios (nome, email, senha, role, status) VALUES (?, ?, ?, "usuario", "pendente")', [nome, email, senhaGerada], (err) => {
        if (err) {
            console.error('ERRO AO REGISTRAR:', err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ sucesso: false, mensagem: 'Este e-mail já está cadastrado.' });
            }
            return res.status(500).json({ sucesso: false, erro: err.message });
        }

        transportador.sendMail({
            from: 'andriellybryam@gmail.com',
            to: 'andriellybryam@gmail.com',
            subject: 'PROAT - Nova Solicitação',
            text: `Nova solicitação pendente.\nNome: ${nome}\nE-mail: ${email}\nSenha Provisória: ${senhaGerada}`
        }, (error) => {
            if (error) console.error('Erro ao notificar admin:', error);
        });

        transportador.sendMail({
            from: 'andriellybryam@gmail.com',
            to: email,
            subject: 'PROAT - Sua senha provisória',
            text: `Olá ${nome}, sua conta foi registrada e está aguardando aprovação.\nSua senha provisória é: ${senhaGerada}\nVocê poderá logar assim que for aprovado.`
        }, (error) => {
            if (error) return res.status(500).json({ sucesso: false, mensagem: 'Erro ao notificar usuário.' });
            res.json({ sucesso: true, mensagem: 'Solicitação enviada! Aguarde a aprovação.' });
        });
    });
});

app.get('/api/solicitacoes', (req, res) => {
    db.query('SELECT id, nome, email, role, status FROM usuarios', (err, results) => {
        if (err) return res.status(500).json({ erro: err.message });
        res.json(results);
    });
});

app.post('/api/decidir-acesso', (req, res) => {
    const { id, novoStatus, novoRole } = req.body;
    db.query('UPDATE usuarios SET status = ?, role = ? WHERE id = ?', [novoStatus, novoRole, id], (err) => {
        if (err) return res.status(500).json({ sucesso: false, erro: err.message });
        res.json({ sucesso: true });
    });
});

// -------------------------------------------------------
// ROTAS DE FLORES E FLORICULTURAS
// -------------------------------------------------------

app.get('/api/localizacoes', (req, res) => {
    db.query('SELECT * FROM floriculturas', (err, results) => {
        if (err) return res.status(500).json({ sucesso: false, erro: err.message });
        res.json({ sucesso: true, dados: results });
    });
});

app.post('/api/localizacoes', (req, res) => {
    const { nome, descricao, latitude, longitude, telefone, endereco } = req.body;
    const query = 'INSERT INTO floriculturas (nome, descricao, latitude, longitude, telefone, endereco) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(query, [nome, descricao, latitude, longitude, telefone, endereco], (err) => {
        if (err) return res.status(500).json({ sucesso: false, erro: err.message });
        res.json({ sucesso: true });
    });
});

app.put('/api/localizacoes/:id', (req, res) => {
    const { id } = req.params;
    const { nome, endereco, telefone, descricao } = req.body;
    db.query('UPDATE floriculturas SET nome = ?, endereco = ?, telefone = ?, descricao = ? WHERE id = ?', 
             [nome, endereco, telefone, descricao, id], (err) => {
        if (err) return res.status(500).json({ sucesso: false, erro: err.message });
        res.json({ sucesso: true });
    });
});

app.delete('/api/localizacoes/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM flores WHERE floricultura_id = ?', [id], () => {
        db.query('DELETE FROM floriculturas WHERE id = ?', [id], (err) => {
            if (err) return res.status(500).json({ sucesso: false, erro: err.message });
            res.json({ sucesso: true });
        });
    });
});

app.get('/api/floriculturas/:id/flores', (req, res) => {
    const { id } = req.params;
    db.query('SELECT * FROM flores WHERE floricultura_id = ?', [id], (err, results) => {
        if (err) return res.status(500).json({ sucesso: false, erro: err.message });
        res.json({ sucesso: true, dados: results });
    });
});

app.post('/api/flores', (req, res) => {
    const { floricultura_id, nome, cor, preco, estoque } = req.body;

    if (!floricultura_id || !nome) {
        return res.status(400).json({ sucesso: false, mensagem: 'Floricultura e nome são obrigatórios.' });
    }

    const query = 'INSERT INTO flores (floricultura_id, nome, cor, preco, estoque) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [floricultura_id, nome, cor, preco, estoque], (err, result) => {
        if (err) {
            console.error('ERRO AO SALVAR FLOR:', err);
            return res.status(500).json({ sucesso: false, erro: err.message });
        }
        res.json({ sucesso: true, id: result.insertId });
    });
});

app.put('/api/flores/:id', (req, res) => {
    const { id } = req.params;
    const { nome, cor, preco, estoque } = req.body;

    const query = 'UPDATE flores SET nome = ?, cor = ?, preco = ?, estoque = ? WHERE id = ?';
    db.query(query, [nome, cor, preco, estoque, id], (err) => {
        if (err) {
            console.error('ERRO AO EDITAR FLOR:', err);
            return res.status(500).json({ sucesso: false, erro: err.message });
        }
        res.json({ sucesso: true });
    });
});

app.delete('/api/flores/:id', (req, res) => {
    const { id } = req.params;

    db.query('DELETE FROM flores WHERE id = ?', [id], (err) => {
        if (err) {
            console.error('ERRO AO EXCLUIR FLOR:', err);
            return res.status(500).json({ sucesso: false, erro: err.message });
        }
        res.json({ sucesso: true });
    });
});

app.listen(3000, () => console.log('Servidor rodando na porta 3000'));
