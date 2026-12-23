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
    setMouseIsOver(false); // Hide the delete button when entering edit mode
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        
        className="bg-blue-500 text-white p-3 border-2 border-[#161C22] border-1 m-2 opacity-60 cursor-grabbing rounded-md relative"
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
        className=" text-md h-[60px] min-w-[50%] items-center min-h-[60px] flex text-left w-full cursor-grab rounded-md rounded-b-none p-3 border-2 border-[#161C22] m-2 hover:ring-rose-500 hover:ring-2 cursor-pointer "
      >
        <textarea
          className="bg-transparent w-full resize-none  rounded border-none text-white focus:outline-none"
          value={task.content}
          autoFocus
          placeholder="Enter task content here..."
          onBlur={toggleEditMode}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.shiftKey) toggleEditMode();
          }}
          onChange={(e) => {
            // Handle content change logic here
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
      className=" text-md h-[60px] min-w-[50%] relative task items-center min-h-[60px] flex text-left w-full cursor-grab rounded-md rounded-b-none p-3 border-2 border-[#161C22] m-2 hover:ring-rose-500 hover:ring-2 cursor-pointer "
    >
      <p className="text-white my-auto h-[90%] w-full overflow-y-auto overflow-x--hidden whitespace-pre-wrap">
        {task.content}
      </p>
      {mouseIsOver && (
        <button
          onClick={() => {
            // Handle delete task logic here
            deleteTask(task.id);
          }}
          className="stroke-gray-500 hover:stroke-red-500 hover:bg-columnBackgroundColor px-1 py-2 rounded ml-auto opacity-60 hover:opacity-100 transition-opacity duration-300"
        >
          <TrashIcon />
        </button>
      )}
    </div>
  );
};

export default TaskCard;
