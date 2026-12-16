import React, { useState } from 'react';
import { TodoItem } from '../../types';
import { Check, Plus, Trash2 } from 'lucide-react';

interface TodoWidgetProps {
  todos: TodoItem[];
  onUpdateTodos?: (todos: TodoItem[]) => void;
}

export const TodoWidget: React.FC<TodoWidgetProps> = ({ todos, onUpdateTodos }) => {
  const [newText, setNewText] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;

    const newItem: TodoItem = {
      id: String(Date.now()),
      text: newText.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    onUpdateTodos?.([...todos, newItem]);
    setNewText('');
  };

  const toggleTodo = (id: string) => {
    onUpdateTodos?.(
      todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    onUpdateTodos?.(todos.filter((t) => t.id !== id));
  };

  return (
    <div className="flex flex-col h-full w-full p-4 select-none text-white overflow-hidden">
      <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
        <h3 className="text-xs font-semibold tracking-wider uppercase text-white/70">
          Tasks ({todos.filter((t) => !t.completed).length})
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {todos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-28 text-white/40 text-sm">
            No tasks yet
          </div>
        ) : (
          todos.map((todo) => (
            <div
              key={todo.id}
              onClick={() => toggleTodo(todo.id)}
              className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all border ${
                todo.completed
                  ? 'bg-white/5 border-transparent text-white/40 line-through'
                  : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                    todo.completed
                      ? 'bg-blue-500 border-blue-500 text-white'
                      : 'border-white/40 group-hover:border-white/70'
                  }`}
                >
                  {todo.completed && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <span className="text-sm font-medium truncate">{todo.text}</span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTodo(todo.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 text-white/40 hover:text-red-400 transition-opacity"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleAdd} className="mt-3 relative">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Add a task..."
          className="w-full pl-3 pr-8 py-2 text-sm bg-white/10 hover:bg-white/15 focus:bg-white/20 border border-white/15 focus:border-white/40 rounded-xl text-white placeholder-white/40 focus:outline-none transition-all"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-white/60 hover:text-white"
        >
          <Plus className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
