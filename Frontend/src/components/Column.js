import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import Task from "./Task";
import { dragTask } from "../features/task/taskSlice";

function Column({ column, colIndex }) {
  const colors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-blue-500",
    "bg-purple-500",
    "bg-green-500",
    "bg-indigo-500",
    "bg-yellow-500",
    "bg-pink-500",
    "bg-sky-500",
  ];

  const [color, setColor] = useState(null);
  const dispatch = useDispatch();

  useEffect(() => {
    setColor(colors[Math.floor(Math.random() * colors.length)]);
  }, []);

  const handleOnDrop = async (e) => {
    const { prevColIndex, taskIndex } = JSON.parse(
      e.dataTransfer.getData("text")
    );

    if (colIndex !== prevColIndex) {
      try {
        // Get the task ID from the source column
        const sourceColumn = column; // This needs access to the full board state
        const taskId = sourceColumn.tasks[taskIndex]._id;
        
        await dispatch(dragTask({
          taskId,
          colIndex,
          prevColIndex
        })).unwrap();
      } catch (error) {
        console.error("Failed to drag task:", error);
      }
    }
  };

  const handleOnDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div
      onDrop={handleOnDrop}
      onDragOver={handleOnDragOver}
      className="scrollbar-hide mx-5 pt-[90px] min-w-[280px]"
    >
      <p className="font-semibold flex items-center gap-2 tracking-widest md:tracking-[.2em] text-[#828fa3]">
        <div className={`rounded-full w-4 h-4 ${color}`} />
        {column.name} ({column.tasks ? column.tasks.length : 0})
      </p>

      <div>
        {column.tasks &&
          column.tasks.map((task, index) => (
            <Task key={task._id || index} taskIndex={index} task={task} colIndex={colIndex} />
          ))}
      </div>
    </div>
  );
}

export default Column;