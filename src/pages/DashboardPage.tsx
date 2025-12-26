import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useTasks } from '../hooks/useTasks'
import TaskList from '../components/TaskList'
import TaskForm from '../components/TaskForm'
import { Task } from '../lib/supabase'

export default function DashboardPage() {
  const { user, signOut } = useAuth()
  const { tasks, loading, createTask, updateTask, deleteTask } = useTasks()
  const [filter, setFilter] = useState<'all' | 'todo' | 'in_progress' | 'done'>('all')
  const [showForm, setShowForm] = useState(false)

  const filteredTasks = filter === 'all'
    ? tasks
    : tasks.filter(task => task.status === filter)

  const taskCounts = {
    all: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary-600">TaskFlow</h1>
              <p className="text-sm text-gray-600 mt-1">{user?.email}</p>
            </div>
            <button onClick={signOut} className="btn-secondary">
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {(['all', 'todo', 'in_progress', 'done'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`card text-left transition-all ${
                filter === status ? 'ring-2 ring-primary-500' : ''
              }`}
            >
              <div className="text-sm font-medium text-gray-600 capitalize">
                {status === 'in_progress' ? 'In Progress' : status}
              </div>
              <div className="text-3xl font-bold text-gray-900 mt-2">
                {taskCounts[status]}
              </div>
            </button>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {filter === 'all' ? 'All Tasks' : filter === 'in_progress' ? 'In Progress Tasks' : `${filter.charAt(0).toUpperCase() + filter.slice(1)} Tasks`}
          </h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary"
          >
            {showForm ? 'Cancel' : '+ New Task'}
          </button>
        </div>

        {/* Task form */}
        {showForm && (
          <div className="mb-6">
            <TaskForm
              onSubmit={async (task) => {
                await createTask(task)
                setShowForm(false)
              }}
              onCancel={() => setShowForm(false)}
            />
          </div>
        )}

        {/* Task list */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No tasks found. Create your first task to get started!</p>
          </div>
        ) : (
          <TaskList
            tasks={filteredTasks}
            onUpdate={updateTask}
            onDelete={deleteTask}
          />
        )}
      </main>
    </div>
  )
}
