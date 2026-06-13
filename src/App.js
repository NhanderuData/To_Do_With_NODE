import React, { useState, useCallback } from 'react';
import './App.css';

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────
let nextId = 1;
const createTarefa = (texto) => ({
  id: nextId++,
  texto: texto.trim(),
  concluida: false,
  criadaEm: new Date(),
});

// ──────────────────────────────────────────────
// Componente: Item de Tarefa
// ──────────────────────────────────────────────
function TarefaItem({ tarefa, onToggle, onRemover }) {
  return (
    <li className={`tarefa-item ${tarefa.concluida ? 'concluida' : ''}`}>
      <button
        className="toggle-btn"
        onClick={() => onToggle(tarefa.id)}
        aria-label={tarefa.concluida ? 'Marcar como pendente' : 'Marcar como concluída'}
      >
        <span className="checkbox">
          {tarefa.concluida && (
            <svg viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 5L4.5 8.5L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </span>
        <span className="tarefa-texto">{tarefa.texto}</span>
      </button>
      <button
        className="remover-btn"
        onClick={() => onRemover(tarefa.id)}
        aria-label="Remover tarefa"
      >
        <svg viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </button>
    </li>
  );
}

// ──────────────────────────────────────────────
// Componente: Filtros
// ──────────────────────────────────────────────
const FILTROS = [
  { valor: 'todas', label: 'Todas' },
  { valor: 'pendentes', label: 'Pendentes' },
  { valor: 'concluidas', label: 'Concluídas' },
];

function Filtros({ filtroAtivo, onChange }) {
  return (
    <div className="filtros" role="tablist" aria-label="Filtrar tarefas">
      {FILTROS.map(({ valor, label }) => (
        <button
          key={valor}
          className={`filtro-btn ${filtroAtivo === valor ? 'ativo' : ''}`}
          onClick={() => onChange(valor)}
          role="tab"
          aria-selected={filtroAtivo === valor}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// ──────────────────────────────────────────────
// App Principal
// ──────────────────────────────────────────────
export default function App() {
  const [tarefas, setTarefas] = useState([
    { id: nextId++, texto: 'Estudar hooks do React', concluida: true, criadaEm: new Date() },
    { id: nextId++, texto: 'Revisar conteúdo de Mensageria', concluida: false, criadaEm: new Date() },
    { id: nextId++, texto: 'Entregar trabalho de Modelagem', concluida: false, criadaEm: new Date() },
  ]);
  const [inputValor, setInputValor] = useState('');
  const [filtro, setFiltro] = useState('todas');

  // ── CRUD ──
  const adicionarTarefa = useCallback((e) => {
    e.preventDefault();
    if (!inputValor.trim()) return;
    setTarefas((prev) => [...prev, createTarefa(inputValor)]);
    setInputValor('');
  }, [inputValor]);

  const toggleTarefa = useCallback((id) => {
    setTarefas((prev) =>
      prev.map((t) => t.id === id ? { ...t, concluida: !t.concluida } : t)
    );
  }, []);

  const removerTarefa = useCallback((id) => {
    setTarefas((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const limparConcluidas = useCallback(() => {
    setTarefas((prev) => prev.filter((t) => !t.concluida));
  }, []);

  // ── Derivados ──
  const pendentes = tarefas.filter((t) => !t.concluida).length;
  const temConcluidas = tarefas.some((t) => t.concluida);

  const tarefasFiltradas = tarefas.filter((t) => {
    if (filtro === 'pendentes') return !t.concluida;
    if (filtro === 'concluidas') return t.concluida;
    return true;
  });

  return (
    <div className="app">
      <div className="container">
        {/* ── Cabeçalho ── */}
        <header className="header">
          <div className="header-top">
            <div className="logo">
              <span className="logo-icon">✦</span>
              <span className="logo-text">TaskFlow</span>
            </div>
            {pendentes > 0 && (
              <div className="badge-pendentes">
                <span>{pendentes}</span>
                <span className="badge-label">{pendentes === 1 ? 'pendente' : 'pendentes'}</span>
              </div>
            )}
            {pendentes === 0 && tarefas.length > 0 && (
              <div className="badge-zerado">Tudo feito! 🎉</div>
            )}
          </div>
          <p className="header-sub">Organize as atividades do semestre</p>
        </header>

        {/* ── Formulário ── */}
        <form className="form-adicionar" onSubmit={adicionarTarefa}>
          <input
            type="text"
            className="input-tarefa"
            placeholder="Adicionar nova tarefa…"
            value={inputValor}
            onChange={(e) => setInputValor(e.target.value)}
            maxLength={120}
            aria-label="Nova tarefa"
          />
          <button
            type="submit"
            className="btn-adicionar"
            disabled={!inputValor.trim()}
          >
            <svg viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 1V13M1 7H13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
            </svg>
            Adicionar
          </button>
        </form>

        {/* ── Filtros ── */}
        <div className="filtros-wrapper">
          <Filtros filtroAtivo={filtro} onChange={setFiltro} />
          {temConcluidas && (
            <button className="btn-limpar" onClick={limparConcluidas}>
              Limpar concluídas
            </button>
          )}
        </div>

        {/* ── Lista ── */}
        {tarefasFiltradas.length === 0 ? (
          <div className="lista-vazia">
            {filtro === 'todas'
              ? 'Nenhuma tarefa ainda. Adicione uma acima!'
              : filtro === 'pendentes'
              ? 'Sem tarefas pendentes. Bom trabalho!'
              : 'Nenhuma tarefa concluída ainda.'}
          </div>
        ) : (
          <ul className="lista-tarefas">
            {tarefasFiltradas.map((tarefa) => (
              <TarefaItem
                key={tarefa.id}
                tarefa={tarefa}
                onToggle={toggleTarefa}
                onRemover={removerTarefa}
              />
            ))}
          </ul>
        )}

        {/* ── Rodapé ── */}
        {tarefas.length > 0 && (
          <footer className="footer">
            {tarefas.length} {tarefas.length === 1 ? 'tarefa' : 'tarefas'} no total
            {' · '}
            {tarefas.filter((t) => t.concluida).length} concluída(s)
          </footer>
        )}
      </div>
    </div>
  );
}
