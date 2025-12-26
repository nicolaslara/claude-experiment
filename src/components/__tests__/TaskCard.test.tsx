import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import TaskCard from '../TaskCard'
import { Task } from '../../lib/supabase'

describe('TaskCard', () => {
  const mockTask: Task = {
    id: '1',
    user_id: 'user-1',
    title: 'Test Task',
    description: 'Test Description',
    status: 'todo',
    priority: 'medium',
    due_date: '2024-12-31',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  }

  const mockOnUpdate = vi.fn()
  const mockOnDelete = vi.fn()

  it('renders task title and description', () => {
    render(<TaskCard task={mockTask} onUpdate={mockOnUpdate} onDelete={mockOnDelete} />)
    expect(screen.getByText('Test Task')).toBeInTheDocument()
    expect(screen.getByText('Test Description')).toBeInTheDocument()
  })

  it('displays priority badge', () => {
    render(<TaskCard task={mockTask} onUpdate={mockOnUpdate} onDelete={mockOnDelete} />)
    expect(screen.getByText('Medium Priority')).toBeInTheDocument()
  })

  it('displays status badge', () => {
    render(<TaskCard task={mockTask} onUpdate={mockOnUpdate} onDelete={mockOnDelete} />)
    expect(screen.getByText('Todo')).toBeInTheDocument()
  })

  it('displays due date when provided', () => {
    render(<TaskCard task={mockTask} onUpdate={mockOnUpdate} onDelete={mockOnDelete} />)
    expect(screen.getByText(/Due:/)).toBeInTheDocument()
  })

  it('does not display due date when not provided', () => {
    const taskWithoutDueDate = { ...mockTask, due_date: null }
    render(<TaskCard task={taskWithoutDueDate} onUpdate={mockOnUpdate} onDelete={mockOnDelete} />)
    expect(screen.queryByText(/Due:/)).not.toBeInTheDocument()
  })
})
