import { SortableContext, useSortable } from "@dnd-kit/sortable";
import TrashIcon from "../icons/TrashIcon";
import type { Column, Id, Task } from "../types";
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from "react";
import PlusIcon from "../icons/PlusIcon";
import TaskCard from "./TaskCard";

interface Props {
  column: Column;
  deleteColumn: (id: Id) => void;
  updateColumnTitle: (id: Id, title: string) => void;
  tasks: Task[];
  createTask: (columnId: Id) => void;
  deleteTask: (id: Id) => void;
  updateTask: (taskId: Id, content: string) => void;
}

const ColumnContainer = ({
  column,
  deleteColumn,
  updateColumnTitle,
  createTask,
  tasks,
  deleteTask,
  updateTask,
}: Props) => {
  const [editMode, setEditMOde] = useState(false);

  const tasksIds = useMemo(() => tasks.map((task) => task.id), [tasks]);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
    disabled: editMode, // Disable dragging when in edit mode
  });


  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="w-full shrink-0 rounded-xl border-2 border-dashed border-rose-500/60 bg-[#161c22]/40 h-72 md:w-80 md:h-[calc(100vh-10rem)] md:min-h-96 lg:w-88"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex w-full shrink-0 flex-col rounded-xl border border-slate-800/90 bg-[#161c22] shadow-lg max-h-[70vh] md:w-80 md:h-[calc(100vh-10rem)] md:min-h-96 md:max-h-[calc(100vh-10rem)] lg:w-88"
    >
      {/* Column title */}
      <div
        {...attributes}
        {...listeners}
        onClick={() => {
          setEditMOde(true);
        }}
        className="flex h-14 shrink-0 cursor-grab items-center justify-between gap-2 rounded-t-xl border-b border-slate-800 bg-[#0d1117]/80 px-3.5 py-2.5 text-sm font-semibold text-slate-100 active:cursor-grabbing"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-slate-800 px-2 text-xs font-medium text-slate-300">
            {tasks.length}
          </span>
          {!editMode ? (
            <span className="truncate">{column.title}</span>
          ) : (
            <input
              value={column.title}
              onChange={(e) => updateColumnTitle(column.id, e.target.value)}
              autoFocus
              onBlur={() => setEditMOde(false)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                setEditMOde(false);
              }}
              className="w-full rounded-md border border-rose-500/70 bg-[#161c22] px-2 py-1 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
              placeholder="Enter column title..."
            />
          )}
        </div>
        <button
          aria-label="Delete column"
          onClick={(e) => {
            e.stopPropagation();
            deleteColumn(column.id);
          }}
          className="shrink-0 rounded-md p-1.5 stroke-slate-400 transition hover:bg-slate-800 hover:stroke-rose-500 cursor-pointer"
        >
          <TrashIcon />
        </button>
      </div>

      {/* Column task container */}
      <div className="flex grow flex-col gap-2.5 overflow-y-auto overflow-x-hidden p-3">
        <SortableContext items={tasksIds}>
          {tasks.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-800/80 p-4 text-center text-xs text-slate-500">
              Drop tasks here or add one below
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                deleteTask={deleteTask}
                updateTask={updateTask}
                key={task.id}
                task={task}
              />
            ))
          )}
        </SortableContext>
      </div>

      {/* Column footer */}
      <button
        onClick={() => {
          createTask(column.id);
        }}
        className="flex h-12 shrink-0 w-full cursor-pointer items-center justify-center gap-2 rounded-b-xl border-t border-slate-800 bg-[#0d1117]/60 px-4 text-sm font-medium text-slate-300 transition hover:bg-[#0d1117] hover:text-rose-400"
      >
        <PlusIcon />
        <span>Add Task</span>
      </button>
    </div>
  );
};

export default ColumnContainer;
