import { useEffect, useMemo, useState } from "react";
import PlusIcon from "../icons/PlusIcon";
import type { Column, Id, Task } from "../types";
import ColumnContainer from "./ColumnContainer";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext } from "@dnd-kit/sortable";
import { createPortal } from "react-dom";
import TaskCard from "./TaskCard";

const COLUMNS_STORAGE_KEY = "kanban_columns";
const TASKS_STORAGE_KEY = "kanban_tasks";
const THEME_STORAGE_KEY = "kanban_theme";

type Theme = "dark" | "light";

const loadTheme = (): Theme => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "dark";
  } catch {
    return "dark";
  }
};

const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
};

const KanbanBoard = () => {
  const [theme, setTheme] = useState<Theme>(loadTheme);

  const [columns, setColumns] = useState<Column[]>(() =>
    loadFromStorage<Column[]>(COLUMNS_STORAGE_KEY, []),
  );
  const columnId = useMemo(() => columns.map((col) => col.id), [columns]);

  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const [tasks, setTasks] = useState<Task[]>(() =>
    loadFromStorage<Task[]>(TASKS_STORAGE_KEY, []),
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(COLUMNS_STORAGE_KEY, JSON.stringify(columns));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [columns]);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [tasks]);

  const createTask = (columnId: Id) => {
    const taskToAdd: Task = {
      id: generateId(),
      columnId,
      content: `Task ${tasks.length + 1}`,
    };
    setTasks((prev) => [...prev, taskToAdd]);
  };

  const [activeColumn, setActiveColumn] = useState<Column | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 5,
      },
    }),
  );

  const createColumn = () => {
    const columnToAdd: Column = {
      id: generateId(),
      title: `Column ${columns.length + 1}`,
    };

    setColumns((prev) => [...prev, columnToAdd]);
  };

  const deleteTask = (taskId: Id) => {
    const updatedTasks = tasks.filter((task) => task.id !== taskId);
    setTasks(updatedTasks);
  };

  const updateTask = (taskId: Id, content: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, content } : task,
      ),
    );
  };

  const generateId = () => {
    return Math.floor(Math.random() * 10001);
  };

  const deleteColumn = (id: Id) => {
    const filterColumn = columns.filter((col) => col.id !== id);
    setColumns(filterColumn);

    const newTasks = tasks.filter((task) => task.columnId !== id);
    setTasks(newTasks);
  };

  const updateColumnTitle = (id: Id, title: string) => {
    setColumns((prevColumns) =>
      prevColumns.map((col) => (col.id === id ? { ...col, title } : col)),
    );
  };

  const onDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === "Column") {
      setActiveColumn(event.active.data.current.column);
      return;
    }

    if (event.active.data.current?.type === "Task") {
      setActiveTask(event.active.data.current.task);
      return;
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveColumn(null);
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const isActiveColumn = active.data.current?.type === "Column";
    if (!isActiveColumn) return;

    const activeColumnId = active.id;
    const overColumnId = over.id;

    if (activeColumnId === overColumnId) return;

    setColumns((columns) => {
      const activeColumnIndex = columns.findIndex(
        (col) => col.id === activeColumnId,
      );

      const overColumnIndex = columns.findIndex(
        (col) => col.id === overColumnId,
      );

      if (activeColumnIndex === -1 || overColumnIndex === -1) return columns;

      return arrayMove(columns, activeColumnIndex, overColumnIndex);
    });
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === "Task";
    const isOverTask = over.data.current?.type === "Task";

    if (!isActiveTask) return;

    // Dropping a task over another task
    if (isActiveTask && isOverTask) {
      setTasks((tasks) => {
        const activeTaskIndex = tasks.findIndex((t) => t.id === activeId);
        const overTaskIndex = tasks.findIndex((t) => t.id === overId);

        if (activeTaskIndex === -1 || overTaskIndex === -1) return tasks;

        const updatedTasks = [...tasks];
        if (updatedTasks[activeTaskIndex].columnId !== updatedTasks[overTaskIndex].columnId) {
          updatedTasks[activeTaskIndex] = {
            ...updatedTasks[activeTaskIndex],
            columnId: updatedTasks[overTaskIndex].columnId,
          };
          return arrayMove(updatedTasks, activeTaskIndex, overTaskIndex - 1 >= 0 ? overTaskIndex - 1 : 0);
        }

        return arrayMove(updatedTasks, activeTaskIndex, overTaskIndex);
      });
      return;
    }

    const isOverColumn = over.data.current?.type === "Column";

    // Dropping a task over a column
    if (isActiveTask && isOverColumn) {
      setTasks((tasks) => {
        const activeTaskIndex = tasks.findIndex((t) => t.id === activeId);
        if (activeTaskIndex === -1) return tasks;
        if (tasks[activeTaskIndex].columnId === overId) return tasks;

        const updatedTasks = [...tasks];
        updatedTasks[activeTaskIndex] = {
          ...updatedTasks[activeTaskIndex],
          columnId: overId,
        };

        return arrayMove(updatedTasks, activeTaskIndex, activeTaskIndex);
      });
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-100 text-slate-900 transition-colors dark:bg-[#0d1117] dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0d1117]/90">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/15 text-sm font-bold text-rose-600 dark:text-rose-400">
              KB
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                Kanban Board
              </h1>
              <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                {columns.length} {columns.length === 1 ? "column" : "columns"} ·{" "}
                {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 transition hover:border-slate-300 hover:bg-slate-200 cursor-pointer dark:border-slate-800 dark:bg-[#161c22] dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
            >
              {theme === "dark" ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.75}
                  stroke="currentColor"
                  className="h-4.5 w-4.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.75}
                  stroke="currentColor"
                  className="h-4.5 w-4.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"
                  />
                </svg>
              )}
            </button>

            <button
              onClick={createColumn}
              className="flex shrink-0 items-center gap-2 rounded-lg bg-rose-500 px-3 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-rose-600 active:scale-[0.98] cursor-pointer sm:px-4 sm:text-sm"
            >
              <PlusIcon />
              <span>Add Column</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Board Area */}
      <main className="w-full flex-1 overflow-x-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-10">
        <DndContext
          sensors={sensors}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onDragOver={onDragOver}
        >
          {columns.length === 0 ? (
            <div className="mx-auto mt-12 flex max-w-md flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#161c22]/60">
              <p className="text-base font-medium text-slate-800 dark:text-slate-200">
                No columns yet
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Create your first column to start organizing tasks.
              </p>
              <button
                onClick={createColumn}
                className="mt-5 flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:border-rose-500 hover:text-rose-600 cursor-pointer dark:border-slate-700 dark:bg-[#0d1117] dark:text-slate-100 dark:hover:border-rose-500 dark:hover:text-white"
              >
                <PlusIcon />
                <span>Add Column</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4 md:flex-row md:items-start">
              <SortableContext items={columnId}>
                {columns.map((column) => (
                  <ColumnContainer
                    updateTask={updateTask}
                    deleteTask={deleteTask}
                    createTask={createTask}
                    updateColumnTitle={updateColumnTitle}
                    key={column.id}
                    column={column}
                    deleteColumn={deleteColumn}
                    tasks={tasks.filter((task) => task.columnId === column.id)}
                  />
                ))}
              </SortableContext>

              <button
                onClick={createColumn}
                className="flex h-14 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white/60 p-4 text-sm font-medium text-slate-600 transition hover:border-rose-500 hover:bg-white hover:text-slate-900 cursor-pointer dark:border-slate-700/80 dark:bg-[#161c22]/50 dark:text-slate-300 dark:hover:border-rose-500 dark:hover:bg-[#161c22] dark:hover:text-white md:w-80 lg:w-88"
              >
                <PlusIcon />
                <span>Add Column</span>
              </button>
            </div>
          )}

          {createPortal(
            <DragOverlay>
              {activeColumn && (
                <ColumnContainer
                  updateTask={updateTask}
                  deleteTask={deleteTask}
                  tasks={tasks.filter(
                    (task) => task.columnId === activeColumn.id,
                  )}
                  updateColumnTitle={updateColumnTitle}
                  column={activeColumn}
                  deleteColumn={deleteColumn}
                  createTask={createTask}
                />
              )}
              {activeTask && (
                <TaskCard
                  task={activeTask}
                  deleteTask={deleteTask}
                  updateTask={updateTask}
                />
              )}
            </DragOverlay>,
            document.body,
          )}
        </DndContext>
      </main>
    </div>
  );
};

export default KanbanBoard;
