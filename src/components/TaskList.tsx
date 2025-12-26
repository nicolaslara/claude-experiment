import { Task, TaskUpdate } from '../lib/supabase'
import TaskCard from './TaskCard'

interface TaskListProps {
  tasks: Task[]
  onUpdate: (id: string, updates: TaskUpdate) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export default function TaskList({ tasks, onUpdate, onDelete }: TaskListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
