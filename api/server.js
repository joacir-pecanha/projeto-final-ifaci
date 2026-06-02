const express = require('express')
const cors = require('cors')
const api = express()

//Middlewares
api.use(express.json())
api.use(cors())

const dados = []
const iot_data = []
const devicesList = []
let id = 0;

// Estado dos controles
const controlState = {
    trava: false,       // false = bloqueada, true = liberada
    velocidade: 0       // 0-100 (sinal analógico)
}

// ==================== ROTAS DE AUTENTICAÇÃO ====================

api.post('/register', (req, res) => {
    const { nome, email, senha } = req.body

    if (!nome || !email || !senha) {
        return res.status(400).send({ message: 'Preencha todos os campos!' })
    }

    const existingUser = dados.find(u => u.email === email)
    if (existingUser) {
        return res.status(409).send({ message: 'Email já cadastrado!' })
    }

    const newUser = {
        id: dados.length + 1,
        nome,
        email,
        senha
    }
    dados.push(newUser)

    return res.status(201).send({
        message: 'Usuário cadastrado com sucesso!',
        user: { id: newUser.id, nome: newUser.nome, email: newUser.email }
    })
})

api.post('/login', (req, res) => {
    const { email, senha } = req.body

    if (!email || !senha) {
        return res.status(400).send({ message: 'Preencha todos os campos!' })
    }

    const user = dados.find(u => u.email === email && u.senha === senha)

    if (!user) {
        return res.status(401).send({ message: 'Email ou senha inválidos!' })
    }

    return res.status(200).send({
        message: 'Login realizado com sucesso!',
        user: { id: user.id, nome: user.nome, email: user.email }
    })
})

// ==================== ROTAS DE USUÁRIOS ====================

api.get('/usuarios', (req, res) => {
    let users = dados;

    res.status(200).send(users)
})

// ==================== ROTAS DE IOT ====================

api.get('/iot', (req, res) => {
    let outputData = iot_data
    res.status(200).send(outputData)
})

//Rota por sensor
api.get('/sensor/:id', (req, res) => {
    let sensor_data = iot_data.find(d => d.id === parseInt(req.params.id))

    if (!sensor_data) {
        return res.status(404).send({ message: 'Sensor não encontrado!' })
    }

    res.status(200).send(sensor_data)
})

api.get('/devices', (req, res) => {
    res.status(200).send(devicesList)
})


api.post('/newData', (req, res) => {
    const {
        temperatura,
        pressao,
        umidade,
        sensor_presenca,
        trava_seguranca,
        velocidade,
        status_esp } = req.body

    id = id + 1;

    if (req.body === null) {
        return res.status(400).send("Dados não encontrados")
    }
    else {
        const newData = {
            id: id,
            temperatura,
            pressao,
            umidade,
            sensor_presenca,
            trava_seguranca,
            velocidade: velocidade || 0,
            status_esp: status_esp !== undefined ? status_esp : true,
            timestamp: new Date().toISOString()
        }
        iot_data.push(newData)
        return res.status(201).send({ message: 'Dados recebidos com sucesso!' })
    }
})

api.put('/sensor/:id', (req, res) => {
    const id = req.params.id
    const newBody = req.body

    const index = iot_data.findIndex(p => p.id === parseInt(id))

    if (index != -1) {
        iot_data[index] = { id: parseInt(id), ...newBody }
        return res.status(200).send({
            "msg": "Dados do sensor atualizados!"
        })
    }
    else {
        return res.status(500).send({
            "msg": "Erro ao atualizar o sensor!"
        })
    }
})

// ==================== ROTAS DE CONTROLE (ESCRITA) ====================

// Sinal Digital - Liberar/Bloquear Trava
api.post('/control/trava', (req, res) => {
    const { estado } = req.body  // true = liberada, false = bloqueada

    if (estado === undefined || estado === null) {
        return res.status(400).send({ message: 'Informe o estado da trava!' })
    }

    controlState.trava = Boolean(estado)

    return res.status(200).send({
        message: `Trava ${controlState.trava ? 'liberada' : 'bloqueada'} com sucesso!`,
        trava: controlState.trava
    })
})

// Sinal Analógico - Proporção de Velocidade (0-100)
api.post('/control/velocidade', (req, res) => {
    const { valor } = req.body  // 0 a 100

    if (valor === undefined || valor === null) {
        return res.status(400).send({ message: 'Informe o valor da velocidade!' })
    }

    const velocidade = Math.max(0, Math.min(100, Number(valor)))
    controlState.velocidade = velocidade

    return res.status(200).send({
        message: `Velocidade ajustada para ${velocidade}%!`,
        velocidade: controlState.velocidade
    })
})

// Ler estado atual dos controles
api.get('/control/status', (req, res) => {
    return res.status(200).send(controlState)
})



const porta = 8080;
api.listen(porta, () => {
    console.log(`API rodando na porta ${porta}`)
})