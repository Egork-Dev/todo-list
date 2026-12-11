import { useRef, useState, type FormEvent } from 'react'
import { loadTasks, storageKey, type Task } from './tasks'

const filters = ['Все', 'Активные', 'Выполненные'] as const
type Filter = typeof filters[number]

function Header() {
  const date = new Intl.DateTimeFormat('ru', {
    day: 'numeric', month: 'long', weekday: 'long',
  }).format(new Date())

  return <header><nav>
    <strong><b>✓</b> Дело<span>.</span></strong>
    <time>{date}</time>
  </nav></header>
}

function Banner() {
  return <section className="banner">
    <div><h1>Список задач<span>.</span></h1><p>Меньше хаоса, больше порядка.</p></div>
    <div className="art" aria-hidden="true">
      <div className="burst"><i /><i /><em /></div><div className="spark">✦</div>
    </div>
  </section>
}

function TaskForm({ onAdd }: { onAdd: (title: string) => void }) {
  const [draft, setDraft] = useState('')
  const input = useRef<HTMLInputElement>(null)

  function submit(event: FormEvent) {
    event.preventDefault()
    const title = draft.trim()
    if (title) {
      onAdd(title)
      setDraft('')
    }
    input.current?.focus()
  }

  return <form onSubmit={submit}>
    <label htmlFor="task">Новая задача</label>
    <div className="entry">
      <input id="task" ref={input} value={draft} onChange={event => setDraft(event.target.value)}
        placeholder="Что нужно сделать?" maxLength={500} required autoComplete="off" />
      <button className="add"><span>＋</span> Добавить</button>
    </div>
  </form>
}

function TaskItem({ task, onToggle, onDelete }: {
  task: Task
  onToggle: () => void
  onDelete: () => void
}) {
  return <li className={task.done ? 'done' : undefined}>
    <label>
      <input type="checkbox" checked={task.done} onChange={onToggle} />
      <span>{task.title}</span>
    </label>
    <button className="delete" aria-label={'Удалить задачу «' + task.title + '»'} onClick={onDelete}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v7m4-7v7" />
      </svg>
    </button>
  </li>
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [filter, setFilter] = useState<Filter>('Все')
  const [saveError, setSaveError] = useState(false)
  const completed = tasks.filter(task => task.done).length
  const counts = { Все: tasks.length, Активные: tasks.length - completed, Выполненные: completed }
  const visible = tasks.filter(task => filter === 'Все' || task.done === (filter === 'Выполненные'))
  const empty = { Все: 'Добавьте первую задачу', Активные: 'Активных задач нет', Выполненные: 'Выполненных задач пока нет' }

  function save(next: Task[]) {
    setTasks(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setSaveError(false)
    } catch {
      setSaveError(true)
    }
  }

  return <>
    <Header />
    <main>
      <Banner />
      <TaskForm onAdd={title => {
        save([{ id: String(Date.now()) + '-' + Math.random(), title, done: false }, ...tasks])
        setFilter('Все')
      }} />
      <section>
        <div className="title"><h2>Мои задачи</h2><span id="counts">Выполнено {completed} из {tasks.length}</span></div>
        <div className="filters" role="group" aria-label="Фильтр задач">
          {filters.map(name => <button key={name} aria-pressed={name === filter} onClick={() => setFilter(name)}>
            {name}{'  '}{counts[name]}
          </button>)}
        </div>
        <ul>{visible.map(task => <TaskItem key={task.id} task={task}
          onToggle={() => save(tasks.map(item => item.id === task.id ? { ...item, done: !item.done } : item))}
          onDelete={() => save(tasks.filter(item => item.id !== task.id))} />)}</ul>
        {!visible.length && <p className="empty">{empty[filter]}</p>}
      </section>
      <footer aria-live="polite">{saveError ? 'Браузер не смог сохранить список' : '✓  Список сохраняется автоматически'}</footer>
    </main>
  </>
}
