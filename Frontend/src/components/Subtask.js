import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { setSubtaskCompleted } from "../features/task/taskSlice";

function Subtask({ index, taskIndex, colIndex }) {
  const dispatch = useDispatch();
  const boards = useSelector((state) => state.boards);
  const board = boards.boards.find((board) => board.isActive === true);
  
  if (!board || !board.columns) return null;
  
  const col = board.columns.find((col, i) => i === colIndex);
  if (!col || !col.tasks) return null;
  
  const task = col.tasks.find((task, i) => i === taskIndex);
  if (!task || !task.subtasks) return null;
  
  const subtask = task.subtasks.find((subtask, i) => i === index);
  if (!subtask) return null;
  
  const checked = subtask.isCompleted;

  const onChange = (e) => {
    dispatch(
      setSubtaskCompleted({
        taskId: task._id,
        subtaskId: subtask._id,
        isCompleted: !checked
      })
    );
  };

  return (
    <div className=" w-full flex hover:bg-[#635fc740] dark:hover:bg-[#635fc740] rounded-md relative items-center justify-start dark:bg-[#20212c]  p-3 gap-4  bg-[#f4f7fd]">
      <input
        className=" w-4 h-4  accent-[#635fc7] cursor-pointer "
        type="checkbox"
        checked={checked}
        onChange={onChange}
      />
      <p className={checked ? " line-through opacity-30 " : ""}>
        {subtask.title}
      </p>
    </div>
  );
}

export default Subtask;