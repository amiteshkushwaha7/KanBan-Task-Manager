import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import taskAPI from './taskAPI';

// Helper function to create task thunks with consistent error handling
const createTaskThunk = (name, apiCall) => createAsyncThunk(
  `tasks/${name}`,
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
export const getAllTasks = createTaskThunk('fetchAll', taskAPI.getAllTasksAPI);
export const getTaskById = createTaskThunk('getById', taskAPI.getTaskByIdAPI);
export const createTask = createTaskThunk('create', taskAPI.createTaskAPI);
export const updateTask = createTaskThunk('update', taskAPI.updateTaskAPI);
export const deleteTask = createTaskThunk('delete', taskAPI.deleteTaskAPI);
export const setSubtaskCompleted = createTaskThunk('setSubtaskCompleted', taskAPI.setSubtaskCompletedAPI);
export const dragTask = createTaskThunk('drag', taskAPI.dragTaskAPI);

const initialState = {
  tasks: [],
  currentTask: null,
  loading: false,
  error: null,
  message: null
};

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    clearTaskError: (state) => {
      state.error = null;
    },
    clearTaskMessage: (state) => {
      state.message = null;
    },
    resetCurrentTask: (state) => {
      state.currentTask = null;
    },
    clearTaskState: (state) => {
      state.tasks = [];
      state.currentTask = null;
      state.loading = false;
      state.error = null;
      state.message = null;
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

    // Fetch Tasks
    addCommonCases(getAllTasks);
    builder.addCase(getAllTasks.fulfilled, (state, action) => {
      state.loading = false;
      state.tasks = action.payload;
      state.message = action.payload.message;
    });

    // Get Task By ID
    addCommonCases(getTaskById);
    builder.addCase(getTaskById.fulfilled, (state, action) => {
      state.loading = false;
      state.currentTask = action.payload;
      state.message = action.payload.message;
    });

    // Create Task
    addCommonCases(createTask);
    builder.addCase(createTask.fulfilled, (state, action) => {
      state.loading = false;
      state.tasks.unshift(action.payload);
      state.message = action.payload.message;
    });

    // Update Task
    addCommonCases(updateTask);
    builder.addCase(updateTask.fulfilled, (state, action) => {
      state.loading = false;
      state.tasks = state.tasks.map(task => 
        task._id === action.payload._id ? action.payload : task
      );
      if (state.currentTask && state.currentTask._id === action.payload._id) {
        state.currentTask = action.payload;
      }
      state.message = action.payload.message;
    });

    // Delete Task
    addCommonCases(deleteTask);
    builder.addCase(deleteTask.fulfilled, (state, action) => {
      state.loading = false;
      state.tasks = state.tasks.filter(t => t._id !== action.payload);
      if (state.currentTask && state.currentTask._id === action.payload) {
        state.currentTask = null;
      }
      state.message = 'Task deleted successfully';
    });

    // Set Subtask Completed
    addCommonCases(setSubtaskCompleted);
    builder.addCase(setSubtaskCompleted.fulfilled, (state, action) => {
      state.loading = false;
      // Update the task in the tasks array
      const taskIndex = state.tasks.findIndex(t => t._id === action.payload._id);
      if (taskIndex !== -1) {
        state.tasks[taskIndex] = action.payload;
      }
      // Update current task if it's the one being modified
      if (state.currentTask && state.currentTask._id === action.payload._id) {
        state.currentTask = action.payload;
      }
    });

    // Drag Task
    addCommonCases(dragTask);
    builder.addCase(dragTask.fulfilled, (state, action) => {
      state.loading = false;
      // Update the task in the tasks array
      const taskIndex = state.tasks.findIndex(t => t._id === action.payload._id);
      if (taskIndex !== -1) {
        state.tasks[taskIndex] = action.payload;
      }
      // Update current task if it's the one being modified
      if (state.currentTask && state.currentTask._id === action.payload._id) {
        state.currentTask = action.payload;
      }
    });
  }
});

export const { 
  clearTaskError, 
  clearTaskMessage, 
  resetCurrentTask, 
  clearTaskState 
} = taskSlice.actions;

export default taskSlice.reducer;