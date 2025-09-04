import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Switch } from "@headlessui/react";
import boardIcon from "../assets/icon-board.svg";
import useDarkMode from "../hooks/useDarkMode";
import darkIcon from "../assets/icon-dark-theme.svg";
import lightIcon from "../assets/icon-light-theme.svg";
import showSidebarIcon from "../assets/icon-show-sidebar.svg";
import hideSidebarIcon from "../assets/icon-hide-sidebar.svg";
import { setBoardActive } from "../features/board/boardSlice";
import AddEditBoardModal from "../modals/AddEditBoardModal";

function Sidebar({ isSideBarOpen, setIsSideBarOpen }) {
  const dispatch = useDispatch();
  const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);
  const [colorTheme, setTheme] = useDarkMode();
  const [darkSide, setDarkSide] = useState(colorTheme === "light" ? true : false);

  const toggleDarkMode = (checked) => {
    setTheme(colorTheme);
    setDarkSide(checked);
  };

  const boards = useSelector((state) => state.boards.boards) || [];

  return (
    <div>
      <div
        className={`transition-all duration-500 ease-in-out z-30 ${
          isSideBarOpen
            ? "fixed top-[72px] left-0 h-screen w-[260px] bg-white dark:bg-[#2b2c37] shadow-2xl"
            : "fixed bottom-10 left-0 flex items-center justify-center w-[56px] h-[48px] bg-[#635FC7] dark:bg-[#2b2c37] hover:bg-[#6d68f0] cursor-pointer rounded-r-full shadow-lg"
        }`}
      >
        {/* Sidebar Content */}
        {isSideBarOpen ? (
          <div className="flex flex-col h-full py-6 px-4">
            <h3 className="text-gray-700 dark:text-gray-300 font-semibold text-sm tracking-wide mb-6">
              ALL BOARDS ({boards?.length || 0})
            </h3>

            {/* Boards List */}
            <div className="flex flex-col flex-1 overflow-y-auto space-y-2">
              {boards.map((board) => (
                <div
                  key={board._id}
                  onClick={() => {
                    dispatch(setBoardActive(board._id));
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-r-full cursor-pointer transition-all duration-300 ${
                    board.isActive
                      ? "bg-[#635fc7] text-white"
                      : "hover:bg-[#635fc71a] dark:hover:bg-white/10 text-gray-500 dark:text-gray-300"
                  }`}
                >
                  <img src={boardIcon} className="h-4" alt="board" />
                  <p className="text-base font-medium truncate">{board.name}</p>
                </div>
              ))}

              {/* Add New Board */}
              <div
                onClick={() => setIsBoardModalOpen(true)}
                className="flex items-center gap-3 px-4 py-3 text-[#635fc7] hover:bg-[#635fc71a] dark:hover:bg-white/10 cursor-pointer rounded-r-full transition-all"
              >
                <img src={boardIcon} className="h-4" alt="new board" />
                <p className="font-medium">+ Create New Board</p>
              </div>
            </div>

            {/* Dark Mode Toggle */}
            <div className="mt-6 flex items-center justify-center gap-4 bg-gray-100 dark:bg-[#20212c] p-3 rounded-lg">
              <img src={lightIcon} alt="light" className="h-5" />
              <Switch
                checked={darkSide}
                onChange={toggleDarkMode}
                className={`${
                  darkSide ? "bg-[#635fc7]" : "bg-gray-300"
                } relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
              >
                <span className="sr-only">Enable dark mode</span>
                <span
                  className={`${
                    darkSide ? "translate-x-6" : "translate-x-1"
                  } inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform`}
                />
              </Switch>
              <img src={darkIcon} alt="dark" className="h-5" />
            </div>

            {/* Hide Sidebar Button */}
            <button
              onClick={() => setIsSideBarOpen(false)}
              className="flex items-center gap-3 text-gray-500 hover:text-[#635fc7] mt-6 px-4 py-3 rounded-r-full hover:bg-[#635fc71a] dark:hover:bg-white/10 transition-all"
            >
              <img src={hideSidebarIcon} className="h-5" alt="hide sidebar" />
              <span>Hide Sidebar</span>
            </button>
          </div>
        ) : (
          <div className="p-3" onClick={() => setIsSideBarOpen(true)}>
            <img src={showSidebarIcon} alt="show sidebar" className="h-5" />
          </div>
        )}
      </div>

      {/* Modal */}
      {isBoardModalOpen && (
        <AddEditBoardModal
          type="add"
          setIsBoardModalOpen={setIsBoardModalOpen}
        />
      )}
    </div>
  );
}

export default Sidebar;