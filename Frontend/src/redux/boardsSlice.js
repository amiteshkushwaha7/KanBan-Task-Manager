import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

// Async thunks for API calls
export const fetchBoards = createAsyncThunk(
  "boards/fetchBoards",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/boards");
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const fetchBoard = createAsyncThunk(
  "boards/fetchBoard",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/boards/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const addBoard = createAsyncThunk(
  "boards/addBoard",
  async (boardData, { rejectWithValue }) => {
    try {
      const response = await api.post("/boards", boardData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const editBoard = createAsyncThunk(
  "boards/editBoard",
  async ({ id, boardData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/boards/${id}`, boardData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const deleteBoard = createAsyncThunk(
  "boards/deleteBoard",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/boards/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const setBoardActive = createAsyncThunk(
  "boards/setBoardActive",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.put(`/boards/${id}/active`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }  
);

export const addTask = createAsyncThunk(
  "boards/addTask",
  async (taskData, { rejectWithValue }) => {
    try {
      const response = await api.post("/tasks", taskData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const editTask = createAsyncThunk(
  "boards/editTask",
  async ({ id, taskData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/tasks/${id}`, taskData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const deleteTask = createAsyncThunk(
  "boards/deleteTask",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/tasks/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const setSubtaskCompleted = createAsyncThunk(
  "boards/setSubtaskCompleted",
  async ({ taskId, subtaskId, isCompleted }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/tasks/${taskId}/subtasks/${subtaskId}`, {
        isCompleted,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const dragTask = createAsyncThunk(
  "boards/dragTask",
  async ({ taskId, colIndex, prevColIndex }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/tasks/${taskId}/drag`, {
        colIndex,
        prevColIndex,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

const boardsSlice = createSlice({
  name: "boards",
  initialState: {
    boards: [],
    loading: false,
    error: null,
    currentBoard: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch boards
      .addCase(fetchBoards.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBoards.fulfilled, (state, action) => {
        state.loading = false;
        state.boards = action.payload;
        // Set first board as active if none is active
        if (state.boards.length > 0 && !state.boards.find((b) => b.isActive)) {
          state.boards[0].isActive = true;
          state.currentBoard = state.boards[0];
        } else {
          state.currentBoard = state.boards.find((b) => b.isActive) || null;
        }
      })
      .addCase(fetchBoards.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch single board
      .addCase(fetchBoard.fulfilled, (state, action) => {
        state.currentBoard = action.payload;
        // Update the board in the boards array
        const index = state.boards.findIndex(
          (b) => b._id === action.payload._id
        );
        if (index !== -1) {
          state.boards[index] = action.payload;
        }
      })
      // Add board
      .addCase(addBoard.fulfilled, (state, action) => {
        state.boards.push(action.payload);
        // Set the new board as active
        state.boards.forEach((b) => (b.isActive = b._id === action.payload._id));
        state.currentBoard = action.payload;
      })
      // Edit board
      .addCase(editBoard.fulfilled, (state, action) => {
        const index = state.boards.findIndex(
          (b) => b._id === action.payload._id
        );
        if (index !== -1) {
          state.boards[index] = action.payload;
          if (state.currentBoard && state.currentBoard._id === action.payload._id) {
            state.currentBoard = action.payload;
          }
        }
      })
      // Delete board
      .addCase(deleteBoard.fulfilled, (state, action) => {
        state.boards = state.boards.filter((b) => b._id !== action.payload);
        if (state.currentBoard && state.currentBoard._id === action.payload) {
          state.currentBoard = state.boards.length > 0 ? state.boards[0] : null;
          if (state.currentBoard) {
            state.currentBoard.isActive = true;
          }
        }
      })
      // Set board active
      .addCase(setBoardActive.fulfilled, (state, action) => {
        state.boards.forEach((b) => {
          b.isActive = b._id === action.payload._id;
        });
        state.currentBoard = action.payload;
      })
      // Add task
      .addCase(addTask.fulfilled, (state, action) => {
        if (state.currentBoard) {
          const column = state.currentBoard.columns.find(
            (col) => col._id === action.payload.column
          );
          if (column) {
            column.tasks = column.tasks || [];
            column.tasks.push(action.payload);
          }
        }
      })
      // Edit task
      .addCase(editTask.fulfilled, (state, action) => {
        if (state.currentBoard) {
          // Find and update the task
          for (const column of state.currentBoard.columns) {
            const taskIndex = column.tasks.findIndex(
              (t) => t._id === action.payload._id
            );
            if (taskIndex !== -1) {
              // If task moved to different column
              if (column._id !== action.payload.column) {
                // Remove from current column
                column.tasks.splice(taskIndex, 1);
                // Add to new column
                const newColumn = state.currentBoard.columns.find(
                  (col) => col._id === action.payload.column
                );
                if (newColumn) {
                  newColumn.tasks.push(action.payload);
                }
              } else {
                // Update in same column
                column.tasks[taskIndex] = action.payload;
              }
              break;
            }
          }
        }
      })
      // Delete task
      .addCase(deleteTask.fulfilled, (state, action) => {
        if (state.currentBoard) {
          for (const column of state.currentBoard.columns) {
            const taskIndex = column.tasks.findIndex(
              (t) => t._id === action.payload
            );
            if (taskIndex !== -1) {
              column.tasks.splice(taskIndex, 1);
              break;
            }
          }
        }
      })
      // Set subtask completed
      .addCase(setSubtaskCompleted.fulfilled, (state, action) => {
        if (state.currentBoard) {
          // Find and update the subtask
          for (const column of state.currentBoard.columns) {
            const task = column.tasks.find(
              (t) => t._id === action.payload._id
            );
            if (task) {
              const subtaskIndex = task.subtasks.findIndex(
                (s) => s._id === action.payload.subtaskId
              );
              if (subtaskIndex !== -1) {
                task.subtasks[subtaskIndex].isCompleted =
                  action.payload.isCompleted;
              }
              break;
            }
          }
        }
      });
  },
});

export const { clearError } = boardsSlice.actions;
export default boardsSlice.reducer;