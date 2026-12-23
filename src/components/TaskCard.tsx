import { useState } from "react";
import TrashIcon from "../icons/TrashIcon";
import type { Task, Id } from "../types";

interface Props {
  task: Task;
  deleteTask: (taskId: Id) => void;
  updateTask: (taskId: Id, content: string) => void;
}

const TaskCard = ({ task, deleteTask, updateTask }: Props) => {
  const [mouseIsOver, setMouseIsOver] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const toggleEditMode = () => {
    setEditMode((prev) => !prev);
    setMouseIsOver(false); // Hide the delete button when entering edit mode
  };

  if (editMode) {
    return (
      <div className=" text-md h-[60px] min-w-[50%] items-center min-h-[60px] flex text-left w-full cursor-grab rounded-md rounded-b-none p-3 border-2 border-[#161C22] m-2 hover:ring-rose-500 hover:ring-2 cursor-pointer ">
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
      onClick={toggleEditMode}
      onMouseEnter={() => setMouseIsOver(true)}
      onMouseLeave={() => setMouseIsOver(false)}
      className=" text-md h-[60px] min-w-[50%] relative task items-center min-h-[60px] flex text-left w-full cursor-grab rounded-md rounded-b-none p-3 border-2 border-[#161C22] m-2 hover:ring-rose-500 hover:ring-2 cursor-pointer "
    >
      <p className="text-white my-auto h-[90%] w-full overflow-y-auto overflow-x--hidden whitespace-pre-wrap">{task.content}</p>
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
