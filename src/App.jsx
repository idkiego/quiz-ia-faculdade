import { useState } from 'react'

export default function App() {
  const [etapa, setEtapa] = useState('inicio')
  const [tema, setTema] = useState('')
  const [quantidade, setQuantidade] = useState(5)
  const [perguntas, setPerguntas] = useState([])
  const [perguntaAtual, setPerguntaAtual] = useState(0)
  const [acertos, setAcertos] = useState(0)
  const [respostaSelecionada, setRespostaSelecionada] = useState(null)
  const [carregando, setCarregando] = useState(false)

  async function gerarQuiz() {
    if (!tema.trim()) return
    setCarregando(true)

    try {
      const res = await fetch('http://localhost:3003/gerar-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tema, quantidade })
      })
      const dados = await res.json()
      setPerguntas(dados.perguntas)
      setEtapa('quiz')
      setPerguntaAtual(0)
      setAcertos(0)
    } catch (e) {
      alert('Erro ao gerar o quiz. Verifique se o servidor está rodando.')
    } finally {
      setCarregando(false)
    }
  }

  function responder(opcaoIndex) {
    if (respostaSelecionada !== null) return
    setRespostaSelecionada(opcaoIndex)

    const correta = perguntas[perguntaAtual].respostaCorreta
    if (opcaoIndex === correta) {
      setAcertos(a => a + 1)
    }

    setTimeout(() => {
      if (perguntaAtual + 1 < perguntas.length) {
        setPerguntaAtual(p => p + 1)
        setRespostaSelecionada(null)
      } else {
        setEtapa('resultado')
      }
    }, 1500)
  }

  function reiniciar() {
    setEtapa('inicio')
    setTema('')
    setPerguntas([])
    setPerguntaAtual(0)
    setAcertos(0)
    setRespostaSelecionada(null)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4ff', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 600, background: '#fff', borderRadius: 16, padding: 32, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>

        {etapa === 'inicio' && (
          <div>
            <h1 style={{ color: '#1e1b4b', marginBottom: 8 }}>Quiz com IA</h1>
            <p style={{ color: '#6b7280', marginBottom: 24 }}>Digite um tema e gere um quiz personalizado!</p>

            <label style={{ display: 'block', color: '#374151', marginBottom: 6, fontWeight: 600 }}>Tema do quiz</label>
            <input
  value={tema}
  onChange={e => setTema(e.target.value)}
  placeholder="Ex: Redes Neurais, Sistema Solar, Segunda Guerra Mundial..."
  style={{ width: '100%', padding: '12px 14px', fontSize: 15, borderRadius: 8, border: '1.5px solid #c7d2fe', outline: 'none', marginBottom: 20, color: '#1e1b4b', background: '#fff' }}
/>

            <label style={{ display: 'block', color: '#374151', marginBottom: 6, fontWeight: 600 }}>Quantidade de perguntas</label>
            <select
  value={quantidade}
  onChange={e => setQuantidade(Number(e.target.value))}
  style={{ width: '100%', padding: '12px 14px', fontSize: 15, borderRadius: 8, border: '1.5px solid #c7d2fe', outline: 'none', marginBottom: 24, color: '#1e1b4b', background: '#fff' }}
><option value={3}>3 perguntas</option>
              <option value={5}>5 perguntas</option>
              <option value={10}>10 perguntas</option>
            </select>

            <button
              onClick={gerarQuiz}
              disabled={carregando}
              style={{ width: '100%', padding: 14, fontSize: 16, borderRadius: 8, background: carregando ? '#a5b4fc' : '#4f46e5', color: '#fff', border: 'none', cursor: carregando ? 'default' : 'pointer', fontWeight: 600 }}
            >
              {carregando ? 'Gerando quiz...' : 'Gerar Quiz'}
            </button>
          </div>
        )}

        {etapa === 'quiz' && perguntas.length > 0 && (
          <div>
            <p style={{ color: '#6b7280', marginBottom: 8 }}>Pergunta {perguntaAtual + 1} de {perguntas.length}</p>
            <h2 style={{ color: '#1e1b4b', marginBottom: 24, fontSize: 20 }}>{perguntas[perguntaAtual].pergunta}</h2>

            {perguntas[perguntaAtual].opcoes.map((opcao, i) => {
              let cor = '#fff'
              let borda = '#e0e7ff'
              let texto = '#1e1b4b'

              if (respostaSelecionada !== null) {
                if (i === perguntas[perguntaAtual].respostaCorreta) {
                  cor = '#dcfce7'; borda = '#22c55e'
                } else if (i === respostaSelecionada) {
                  cor = '#fee2e2'; borda = '#ef4444'
                }
              }

              return (
                <button
                  key={i}
                  onClick={() => responder(i)}
                  disabled={respostaSelecionada !== null}
                  style={{ display: 'block', width: '100%', textAlign: 'left', padding: '14px 16px', marginBottom: 10, borderRadius: 8, border: `2px solid ${borda}`, background: cor, color: texto, fontSize: 15, cursor: respostaSelecionada === null ? 'pointer' : 'default' }}
                >
                  {opcao}
                </button>
              )
            })}
          </div>
        )}

        {etapa === 'resultado' && (
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ color: '#1e1b4b', marginBottom: 8 }}>Resultado</h1>
            <p style={{ fontSize: 48, fontWeight: 'bold', color: '#4f46e5', margin: '20px 0' }}>
              {acertos} / {perguntas.length}
            </p>
            <p style={{ color: '#6b7280', marginBottom: 24 }}>
              Você acertou {acertos} de {perguntas.length} perguntas sobre {tema}
            </p>
            <button
              onClick={reiniciar}
              style={{ width: '100%', padding: 14, fontSize: 16, borderRadius: 8, background: '#4f46e5', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600 }}
            >
              Fazer outro Quiz
            </button>
          </div>
        )}

      </div>
    </div>
  )
}