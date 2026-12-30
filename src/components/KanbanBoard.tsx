import { useEffect, useMemo, useState } from "react";
import PlusIcon from "../icons/PlusIcon";
import type { Column, Id, Task } from "../types";
import ColumnContainer from "./ColumnContainer";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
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
  const [columns, setColumns] = useState<Column[]>(() =>
    loadFromStorage<Column[]>(COLUMNS_STORAGE_KEY, []),
  );
  const columnId = useMemo(() => columns.map((col) => col.id), [columns]);

  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const [tasks, setTasks] = useState<Task[]>(() =>
    loadFromStorage<Task[]>(TASKS_STORAGE_KEY, []),
  );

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
        distance: 3,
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
    <div className="m-auto flex min-h-screen  w-full items-center  overflow-x-auto overflow-y-hidden px-[40px] ">
      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragOver={onDragOver}
      >
        <div className="m-auto flex gap-4">
          <div className="flex gap-4">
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
          </div>
          <button
            onClick={() => createColumn()}
            className=" flex items-center justify-center gap-2 h-[60px] w-[350px] min-w-[350px] cursor-pointer rounded-lg mainBackgroundColor border-2 border-[#161C22] p-4 ring-rose-500 hover:ring-2"
          >
            <PlusIcon /> Add Column
          </button>
        </div>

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
    </div>
  );
};

export default KanbanBoard;
