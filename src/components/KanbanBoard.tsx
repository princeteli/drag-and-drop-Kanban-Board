import PlusIcon from "../icons/PlusIcon";

const KanbanBoard = () => {
  const createNewColumn = () => {};

  return (
    <div className="m-auto flex min-h-screen  w-full items-center overflow-x-auto overflow-y-hidden px-[40px ">
      <div className="m-auto">
        <button
          onClick={createNewColumn}
          className=" flex  gap-2  h-[60px] w-[350px]  min-w-[350px] cursor-pointer rounded-lg mainBackgroundColor border-2 border-[#161C22] p-4 ring-rose-500 hover:ring-2"
        >
          <PlusIcon /> Add Column
        </button>
      </div>
    </div>
  );
};

export default KanbanBoard;
