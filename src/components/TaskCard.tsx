import { useState } from "react";
import TrashIcon from "../icons/TrashIcon";
import type { Task, Id } from "../types";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface Props {
  task: Task;
  deleteTask: (taskId: Id) => void;
  updateTask: (taskId: Id, content: string) => void;
}

const TaskCard = ({ task, deleteTask, updateTask }: Props) => {
  const [mouseIsOver, setMouseIsOver] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
    disabled: editMode, // Disable dragging when in edit mode
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  const toggleEditMode = () => {
    setEditMode((prev) => !prev);
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="min-h-18 w-full cursor-grabbing rounded-lg border-2 border-dashed border-rose-500/70 bg-slate-100 p-3 opacity-60 dark:bg-[#0d1117]/60"
      />
    );
  }

  if (editMode) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className="min-h-18 w-full rounded-lg border border-rose-500 bg-white p-3 shadow-sm dark:bg-[#0d1117]"
      >
        <textarea
          className="w-full resize-none bg-transparent text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
          rows={2}
          value={task.content}
          autoFocus
          placeholder="Enter task content here..."
          onBlur={toggleEditMode}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.shiftKey) toggleEditMode();
          }}
          onChange={(e) => {
            updateTask(task.id, e.target.value);
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={toggleEditMode}
      onMouseEnter={() => setMouseIsOver(true)}
      onMouseLeave={() => setMouseIsOver(false)}
      className="group task relative flex min-h-16 w-full cursor-grab items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-left shadow-sm transition hover:border-rose-500/70 hover:bg-white active:cursor-grabbing dark:border-slate-800/90 dark:bg-[#0d1117] dark:hover:bg-[#111720]"
    >
      <p className="max-h-28 w-full overflow-y-auto wrap-break-word whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
        {task.content}
      </p>
      <button
        aria-label="Delete task"
        onClick={(e) => {
          e.stopPropagation();
          deleteTask(task.id);
        }}
        className={`shrink-0 rounded-md p-1.5 stroke-slate-500 transition hover:bg-slate-200 hover:stroke-rose-600 cursor-pointer dark:stroke-slate-400 dark:hover:bg-slate-800 dark:hover:stroke-rose-500 ${
          mouseIsOver ? "opacity-100" : "opacity-100 md:opacity-0 md:group-hover:opacity-100"
        }`}
      >
        <TrashIcon />
      </button>
    </div>
  );
};

export default TaskCard;
