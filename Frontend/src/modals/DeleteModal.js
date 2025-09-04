import React from "react";

function DeleteModal({ type, title, onDeleteBtnClick, setIsDeleteModalOpen }) {
  return (
    <div
      onClick={(e) => {
        if (e.target !== e.currentTarget) {
          return;
        }
        setIsDeleteModalOpen(false);
      }}
      className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4"
    >
      {/* Delete Modal */}
      <div className="bg-white dark:bg-[#2b2c37] rounded-xl p-8 max-w-md w-full">
        <h3 className="font-bold text-red-500 text-xl mb-4">
          Delete this {type}?
        </h3>
        {type === "task" ? (
          <p className="text-gray-500 text-sm mb-6">
            Are you sure you want to delete the "{title}" task and its subtasks?
            This action cannot be reversed.
          </p>
        ) : (
          <p className="text-gray-500 text-sm mb-6">
            Are you sure you want to delete the "{title}" board? This action
            will remove all columns and tasks and cannot be reversed.
          </p>
        )}

        <div className="flex space-x-4">
          <button
            onClick={onDeleteBtnClick}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-full transition-colors"
          >
            Delete
          </button>
          <button
            onClick={() => setIsDeleteModalOpen(false)}
            className="flex-1 bg-[#635fc71a] hover:bg-[#635fc72a] text-[#635fc7] dark:bg-gray-700 dark:hover:bg-gray-600 py-2 rounded-full transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteModal;