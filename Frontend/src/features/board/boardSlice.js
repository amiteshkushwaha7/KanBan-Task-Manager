import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import boardAPI from './boardAPI';

// Helper function to create board thunks with consistent error handling
const createBoardThunk = (name, apiCall) => createAsyncThunk(
  `boards/${name}`,
  async (data, { rejectWithValue }) => {
    try {
      const response = await apiCall(data);
      return response;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

// Create all thunks using the helper
export const fetchBoards = createBoardThunk('fetchAll', boardAPI.getAllBoardsAPI);
export const fetchBoard = createBoardThunk('getById', boardAPI.getBoardByIdAPI);
export const addBoard = createBoardThunk('create', boardAPI.createBoardAPI);
export const editBoard = createBoardThunk('update', boardAPI.updateBoardAPI);
export const deleteBoard = createBoardThunk('delete', boardAPI.deleteBoardAPI);
export const setBoardActive = createBoardThunk('setActive', boardAPI.setBoardActiveAPI);

const initialState = {
  boards: [],
  loading: false,
  error: null,
  currentBoard: null,
};

const boardsSlice = createSlice({
  name: 'boards',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearBoardState: (state) => {
      state.boards = [];
      state.currentBoard = null;
      state.loading = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    // Helper function for common pending/rejected cases
    const addCommonCases = (thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload?.message || 'Request failed';
        });
    };

    // Fetch Boards
    addCommonCases(fetchBoards);
    builder.addCase(fetchBoards.fulfilled, (state, action) => {
      state.loading = false;
      state.boards = action.payload;
      // Set first board as active if none is active
      if (state.boards.length > 0 && !state.boards.find((b) => b.isActive)) {
        state.boards[0].isActive = true;
        state.currentBoard = state.boards[0];
      } else {
        state.currentBoard = state.boards.find((b) => b.isActive) || null;
      }
    });

    // Fetch Single Board
    addCommonCases(fetchBoard);
    builder.addCase(fetchBoard.fulfilled, (state, action) => {
      state.loading = false;
      state.currentBoard = action.payload;
      // Update the board in the boards array
      const index = state.boards.findIndex(
        (b) => b._id === action.payload._id
      );
      if (index !== -1) {
        state.boards[index] = action.payload;
      }
    });

    // Add Board
    addCommonCases(addBoard);
    builder.addCase(addBoard.fulfilled, (state, action) => {
      state.loading = false;
      state.boards.push(action.payload);
      // Set the new board as active
      state.boards.forEach((b) => (b.isActive = b._id === action.payload._id));
      state.currentBoard = action.payload;
    });

    // Edit Board
    addCommonCases(editBoard);
    builder.addCase(editBoard.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.boards.findIndex(
        (b) => b._id === action.payload._id
      );
      if (index !== -1) {
        state.boards[index] = action.payload;
        if (state.currentBoard && state.currentBoard._id === action.payload._id) {
          state.currentBoard = action.payload;
        }
      }
    });

    // Delete Board
    addCommonCases(deleteBoard);
    builder.addCase(deleteBoard.fulfilled, (state, action) => {
      state.loading = false;
      state.boards = state.boards.filter((b) => b._id !== action.payload);
      if (state.currentBoard && state.currentBoard._id === action.payload) {
        state.currentBoard = state.boards.length > 0 ? state.boards[0] : null;
        if (state.currentBoard) {
          state.currentBoard.isActive = true;
        }
      }
    });

    // Set Board Active
    addCommonCases(setBoardActive);
    builder.addCase(setBoardActive.fulfilled, (state, action) => {
      state.loading = false;
      state.boards.forEach((b) => {
        b.isActive = b._id === action.payload._id;
      });
      state.currentBoard = action.payload;
    });
  }
});

export const { clearError, clearBoardState } = boardsSlice.actions;
export default boardsSlice.reducer;