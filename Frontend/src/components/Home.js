import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AddEditBoardModal from "../modals/AddEditBoardModal";
import Column from "./Column";
import EmptyBoard from "./EmptyBoard";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { fetchBoards } from "../features/board/boardSlice";

function Home() {
  const [windowSize, setWindowSize] = useState([
    window.innerWidth,
    window.innerHeight,
  ]);

  useEffect(() => {
    const handleWindowResize = () => {
      setWindowSize([window.innerWidth, window.innerHeight]);
    };

    window.addEventListener("resize", handleWindowResize);

    return () => {
      window.removeEventListener("resize", handleWindowResize);
    };
  }, []);

  const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);
  const dispatch = useDispatch();
  const { boards, currentBoard, loading } = useSelector((state) => state.boards);
  const [isSideBarOpen, setIsSideBarOpen] = useState(true);

  useEffect(() => {
    if (boards.length === 0) {
      dispatch(fetchBoards());
    }
  }, [dispatch, boards.length]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#f4f7fd] dark:bg-[#20212c]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#f4f7fd] dark:bg-[#20212c] min-h-screen">
      <Header 
        setIsBoardModalOpen={setIsBoardModalOpen} 
        isBoardModalOpen={isBoardModalOpen} 
      />
      
      <div
        className={
          windowSize[0] >= 768 && isSideBarOpen
            ? "pt-16 h-screen flex dark:bg-[#20212c] overflow-x-scroll gap-6 ml-[261px]"
            : "pt-16 h-screen flex dark:bg-[#20212c] overflow-x-scroll gap-6"
        }
      >
        {windowSize[0] >= 768 && (
          <Sidebar
            setIsBoardModalOpen={setIsBoardModalOpen}
            isBoardModalOpen={isBoardModalOpen}
            isSideBarOpen={isSideBarOpen}
            setIsSideBarOpen={setIsSideBarOpen}
          />
        )}

        {/* Columns Section */}
        {currentBoard && currentBoard.columns && currentBoard.columns.length > 0 ? (
          <>
            {currentBoard.columns.map((col, index) => (
              <Column key={col._id || index} colIndex={index} column={col} />
            ))}
            <div
              onClick={() => {
                setIsBoardModalOpen(true);
              }}
              className="h-screen dark:bg-[#2b2c3740] flex justify-center items-center font-bold text-2xl hover:text-[#635FC7] transition duration-300 cursor-pointer bg-[#E9EFFA] scrollbar-hide mb-2 mx-5 pt-[90px] min-w-[280px] text-[#828FA3] mt-[135px] rounded-lg"
            >
              + New Column
            </div>
          </>
        ) : (
          <EmptyBoard type="edit" />
        )}
        {isBoardModalOpen && (
          <AddEditBoardModal
            type="edit"
            setIsBoardModalOpen={setIsBoardModalOpen}
          />
        )}
      </div>
    </div>
  );
}

export default Home;