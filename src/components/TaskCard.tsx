import { useState } from "react";
import TrashIcon from "../icons/TrashIcon";
import type { Task,Id } from "../types";

interface Props {
  task: Task;
  deleteTask: (taskId: Id) => void;
}

const TaskCard = ({ task, deleteTask }: Props) => {
const [mouseIsOver,setMouseIsOver] = useState(false);


  return (
    <div
    onMouseEnter={()=>setMouseIsOver(true)}
    onMouseLeave={()=>setMouseIsOver(false)}
     className=" text-md h-[60px] min-w-[50%] items-center min-h-[60px] flex text-left w-full cursor-grab rounded-md rounded-b-none p-3 border-2 border-[#161C22] m-2 hover:ring-rose-500 hover:ring-2 cursor-pointer ">
      {task.content}
    {mouseIsOver && (
      <button 
      onClick={() => {
        // Handle delete task logic here
        deleteTask(task.id);
      }}
      className="stroke-gray-500 hover:stroke-red-500 hover:bg-columnBackgroundColor px-1 py-2 rounded ml-auto opacity-60 hover:opacity-100 transition-opacity duration-300">
        <TrashIcon />
      </button>
    )}
    </div>
  )
}

export default TaskCard
