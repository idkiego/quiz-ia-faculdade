require('dotenv').config()
const express = require('express')
const cors = require('cors')
const Groq = require('groq-sdk')

const app = express()
app.use(cors())
app.use(express.json())

const client = new Groq({ apiKey: process.env.GROQ_API_KEY })

app.post('/gerar-quiz', async (req, res) => {
  const { tema, quantidade } = req.body

  const variacao = Math.random().toString(36).substring(7)
const topicos = ['história', 'curiosidades', 'detalhes técnicos', 'aplicações práticas', 'fatos pouco conhecidos', 'comparações', 'números e estatísticas', 'pessoas envolvidas', 'impactos e consequências']
const topicosEscolhidos = topicos.sort(() => Math.random() - 0.5).slice(0, quantidade)

const prompt = `Gere um quiz de múltipla escolha sobre o tema "${tema}" com exatamente ${quantidade} perguntas.

Cada pergunta deve focar em um destes ângulos diferentes, na ordem: ${topicosEscolhidos.join(', ')}.

Evite perguntas genéricas ou as mais óbvias sobre o tema — explore aspectos específicos e menos previsíveis.

Responda APENAS com um JSON válido, sem nenhum texto antes ou depois, no seguinte formato:

{
  "perguntas": [
    {
      "pergunta": "texto da pergunta",
      "opcoes": ["opção A", "opção B", "opção C", "opção D"],
      "respostaCorreta": 0
    }
  ]
}

O campo "respostaCorreta" deve ser o índice (0, 1, 2 ou 3) da opção correta no array "opcoes".`

  try {
   const message = await client.chat.completions.create({
  model: 'llama-3.3-70b-versatile',
  max_tokens: 2048,
  temperature: 1.2,
  messages: [{ role: 'user', content: prompt }]
})

    let texto = message.choices[0].message.content.trim()
    texto = texto.replace(/```json|```/g, '').trim()

    const dados = JSON.parse(texto)
    res.json(dados)
  } catch (error) {
    console.error('ERRO:', error)
    res.status(500).json({ erro: error.message })
  }
})

app.listen(3003, () => {
  console.log('Servidor do quiz rodando em http://localhost:3003')
})