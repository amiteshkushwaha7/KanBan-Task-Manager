import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ElipsisMenu from "../components/ElipsisMenu";
import elipsis from "../assets/icon-vertical-ellipsis.svg";
import { deleteTask, updateTask } from "../features/task/taskSlice";
import Subtask from "../components/Subtask";
import AddEditTaskModal from "./AddEditTaskModal";
import DeleteModal from "./DeleteModal";

function TaskModal({ task, colIndex, taskIndex, setIsTaskModalOpen }) {
  const dispatch = useDispatch();
  const [isElipsisMenuOpen, setIsElipsisMenuOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  
  const boards = useSelector((state) => state.boards.boards);
  const currentBoard = boards.find((board) => board.isActive);
  const columns = currentBoard?.columns || [];
  
  const subtasks = task?.subtasks || [];
  const completed = subtasks.filter(subtask => subtask.isCompleted).length;

  const [status, setStatus] = useState(task?.status || "");
  const [newColIndex, setNewColIndex] = useState(colIndex);

  const onChange = (e) => {
    setStatus(e.target.value);
    setNewColIndex(e.target.selectedIndex);
  };

  const onClose = (e) => {
    if (e.target !== e.currentTarget) {
      return;
    }
    
    if (status !== task.status) {
      dispatch(
        updateTask({
          id: task._id,
          taskData: {
            ...task,
            status,
            newColIndex,
            prevColIndex: colIndex
          }
        })
      );
    }
    setIsTaskModalOpen(false);
  };

  const onDeleteBtnClick = () => {
    dispatch(deleteTask(task._id));
    setIsTaskModalOpen(false);
    setIsDeleteModalOpen(false);
  };

  const setOpenEditModal = () => {
    setIsAddTaskModalOpen(true);
    setIsElipsisMenuOpen(false);
  };

  const setOpenDeleteModal = () => {
    setIsElipsisMenuOpen(false);
    setIsDeleteModalOpen(true);
  };

  if (!task) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4"
    >
      {/* Task Modal */}
      <div className="bg-white dark:bg-[#2b2c37] rounded-xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-lg font-bold">{task.title}</h1>
          <img
            onClick={() => setIsElipsisMenuOpen(!isElipsisMenuOpen)}
            src={elipsis}
            alt="options"
            className="cursor-pointer h-6"
          />
          {isElipsisMenuOpen && (
            <ElipsisMenu
              setOpenEditModal={setOpenEditModal}
              setOpenDeleteModal={setOpenDeleteModal}
              type="Task"
            />
          )}
        </div>

        {task.description && (
          <p className="text-gray-500 text-sm mb-6">
            {task.description}
          </p>
        )}

        <p className="text-gray-500 text-sm mb-4">
          Subtasks ({completed} of {subtasks.length})
        </p>

        {/* Subtasks section */}
        <div className="space-y-2 mb-6">
          {subtasks.map((subtask, index) => (
            <Subtask
              key={subtask._id || index}
              index={index}
              taskIndex={taskIndex}
              colIndex={colIndex}
            />
          ))}
        </div>

        {/* Current Status Section */}
        <div className="mb-4">
          <label className="text-sm text-gray-500 dark:text-gray-300 mb-2 block">
            Current Status
          </label>
          <select
            className="w-full px-4 py-2 rounded-md text-sm bg-transparent border border-gray-300 dark:border-gray-600 focus:outline-[#635fc7] focus:border-[#635fc7]"
            value={status}
            onChange={onChange}
          >
            {columns.map((col, index) => (
              <option key={col._id || index} value={col.name}>
                {col.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isDeleteModalOpen && (
        <DeleteModal
          onDeleteBtnClick={onDeleteBtnClick}
          setIsDeleteModalOpen={setIsDeleteModalOpen}
          type="task"
          title={task.title}
        />
      )}

      {isAddTaskModalOpen && (
        <AddEditTaskModal
          setIsAddTaskModalOpen={setIsAddTaskModalOpen}
          setIsTaskModalOpen={setIsTaskModalOpen}
          type="edit"
          task={task}
          prevColIndex={colIndex}
        />
      )}
    </div>
  );
}

export default TaskModal;