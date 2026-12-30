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
        className="
    columnBackgroundColor 
    opacity-50
    border-1 
    border-white
    w-[350px]
    h-[500px]
    max-h-[500px]
    rounded-md
    flex
    flex-col
    "
      ></div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="
    columnBackgroundColor 
    w-[400px]
    h-[500px]
    max-h-[500px]
    rounded-md
    flex
    flex-col
    "
    >
      {/* Column title */}
      <div
        {...attributes}
        {...listeners}
        onClick={() => {
          setEditMOde(true);
        }}
        className="
      mainBackgroundColor
      text-md 
      h-[60px]
      cursor-grab
      rounded-md
      rounded-b-none
      p-3 
      font-bold
      border-columnBackgroundColor
      border-4
      flex
      items-center
      justify-between
      "
      >
        <div className="flex gap-2">
          <div
            className="flex
             justify-center 
            items-center
              bg-columnBackgroundColor
            px-2
            py-1
           text-sm
           rounded-full
           "
          >
            {tasks.length}
          </div>
          {!editMode && column.title}
          {editMode && (
            <input
              value={column.title}
              onChange={(e) => updateColumnTitle(column.id, e.target.value)}
              autoFocus
              onBlur={() => setEditMOde(false)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                setEditMOde(false);
              }}
              className="bg-columnBackgroundColor text-white placeholder:text-gray-500 border border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter column title..."
            />
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteColumn(column.id);
          }}
          className="stroke-gray-500 hover:stroke-red-500 hover:bg-columnBackgroundColor px-1 py-2 rounded"
        >
          <TrashIcon />
        </button>
      </div>

      {/* Column task container */}
      <div className="flex flex-grow flex-col overflow-y-auto overflow-x-hidden">
          <SortableContext items={tasksIds}>

        {tasks.map((task) => (
        
          <TaskCard  deleteTask={deleteTask} updateTask={updateTask} key={task.id} task={task} />
        ))}
        </SortableContext>
      </div>
      {/* column footer  */}
      <button
        onClick={() => {
          createTask(column.id);
        }}
        className=" flex items-center justify-center gap-2 h-[60px] w-full cursor-pointer rounded-b-md mainBackgroundColor border-2 border-[#161C22] p-4 ring-rose-500 hover:ring-2"
      >
        <PlusIcon /> Add Task
      </button>
    </div>
  );
};

export default ColumnContainer;
