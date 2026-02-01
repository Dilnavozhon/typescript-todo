// App.tsx
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// 1. Types
export type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

// 2. Context Type
interface TodoContextType {
  todos: Todo[];
  addTodo: (title: string) => void;
  toggleTodo: (id: number) => void;
  deleteTodo: (id: number) => void;
}

// 3. Context
const TodoContext = createContext<TodoContextType | null>(null);

// 4. Provider
const TodoProvider = ({ children }: { children: ReactNode }) => {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem("todos");
    return saved ? JSON.parse(saved) : [];
  });

  // 🔐 localStorage sync
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = (title: string) => {
    if (!title.trim()) return; // ❌ bo‘sh bo‘lsa qo‘shmaydi
    setTodos([
      ...todos,
      { id: Date.now(), title: title.trim(), completed: false },
    ]);
  };

  const toggleTodo = (id: number) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  return (
    <TodoContext.Provider value={{ todos, addTodo, toggleTodo, deleteTodo }}>
      {children}
    </TodoContext.Provider>
  );
};

// 5. Hook
const useTodo = () => {
  const context = useContext(TodoContext);
  if (!context) throw new Error("useTodo must be used inside TodoProvider");
  return context;
};

// 6. Form
const TodoForm = () => {
  const [text, setText] = useState("");
  const { addTodo } = useTodo();

  return (
    <div className="flex gap-2">
      <Input
        placeholder="Yangi todo yozing..."
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <Button
        onClick={() => {
          addTodo(text);
          setText("");
        }}
      >
        Qo‘shish
      </Button>
    </div>
  );
};

// 7. List
const TodoList = () => {
  const { todos, toggleTodo, deleteTodo } = useTodo();

  if (todos.length === 0) {
    return (
      <p className="text-center text-muted-foreground mt-6">
        Hozircha todo yo‘q ✨
      </p>
    );
  }

  return (
    <div className="space-y-3 mt-4">
      {todos.map((todo) => (
        <Card key={todo.id} className="transition hover:shadow-md">
          <CardContent className="flex justify-between items-center p-4">
            <span
              onClick={() => toggleTodo(todo.id)}
              className={`cursor-pointer select-none ${
                todo.completed
                  ? "line-through text-muted-foreground"
                  : "font-medium"
              }`}
            >
              {todo.title}
            </span>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => deleteTodo(todo.id)}
            >
              O‘chirish
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// 8. App
export default function App() {
  return (
    <TodoProvider>
      <div className="max-w-md mx-auto mt-12">
        <h1 className="text-3xl font-bold mb-6 text-center">📝 Todo List</h1>
        <TodoForm />
        <TodoList />
      </div>
    </TodoProvider>
  );
}
