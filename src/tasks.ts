export type Task = { id: string; title: string; done: boolean }
export const storageKey = 'delo.tasks.v1'

export function loadTasks(): Task[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (Array.isArray(saved)) {
      return saved.filter(task => task && typeof task.id === 'string'
        && typeof task.title === 'string' && typeof task.done === 'boolean')
    }
  } catch {
    // Start with the example tasks if the saved list cannot be read.
  }
  return ['Составить план на неделю', 'Купить продукты', 'Прочитать 20 страниц книги',
    'Разобрать рабочий стол', 'Сделать утреннюю зарядку']
    .map((title, index) => ({ id: String(index), title, done: index > 2 }))
}
