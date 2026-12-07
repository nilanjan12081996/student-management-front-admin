import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../store/Api";
import errorHandler from "../store/ErrorHandler";

/**
 * =========================================================================
 * STUDENT API THUNKS
 * Connected to Java Spring Boot:
 * 1. GET /student/list (All)
 *    GET /student/active (Active)
 *    GET /student/inactive-list (Inactive)
 * 2. POST /student/add (or /student/create)
 * 3. PUT /student/update/{id}
 * 4. DELETE /student/delete/{id}
 * =========================================================================
 */

const STUDENT_FILTER_ENDPOINTS = {
  ALL: "/student/list",
  ACTIVE: "/student/active",
  INACTIVE: "/student/inactive-list",
};

// 1. GET STUDENTS (supports filter: ALL | ACTIVE | INACTIVE)
export const getStudentList = createAsyncThunk(
  "students/getStudentList",
  async (arg = {}, { rejectWithValue }) => {
    try {
      const filterKey = arg?.filter || "ALL";
      const endpoint = STUDENT_FILTER_ENDPOINTS[filterKey] || "/student/list";
      const response = await api.get(endpoint);
      if (
        response?.status === 200 ||
        response?.data?.status_code === 200 ||
        response?.data?.statusCode === 200 ||
        response?.data?.status === true ||
        Array.isArray(response?.data)
      ) {
        return response?.data;
      } else {
        const errors = errorHandler(response);
        return rejectWithValue(errors);
      }
    } catch (error) {
      const errors = errorHandler(error);
      return rejectWithValue(errors);
    }
  },
  {
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { students } = getState();
      if (students?.loading) {
        return false;
      }
    },
  }
);

// 2. ADD STUDENT (Endpoint: /student/add)
export const addStudent = createAsyncThunk(
  "students/addStudent",
  async (userInput, { rejectWithValue, dispatch, getState }) => {
    try {
      // Strip any client-only fields before sending to backend
      const { id, createdAt, created_at, ...cleanInput } = userInput || {};
      const payload = {
        name: cleanInput.name || cleanInput.studentName || "",
        email: cleanInput.email || cleanInput.studentEmail || "",
        phone: cleanInput.phone || cleanInput.studentPhone || "",
      };

      let response;
      try {
        response = await api.post("/student/add", payload);
      } catch (err) {
        const status = err?.response?.status;
        if (status === 400 || status === 500) {
          // Retry with camelCase DTO or without status if backend expects different fields
          try {
            response = await api.post("/student/add", {
              studentName: payload.name,
              studentEmail: payload.email,
              studentPhone: payload.phone,
            });
          } catch (camelErr) {
            try {
              response = await api.post("/student/add", {
                name: payload.name,
                email: payload.email,
                phone: payload.phone,
              });
            } catch (minimalErr) {
              throw err;
            }
          }
        } else if (status === 404 || status === 405) {
          response = await api.post("/student/create", payload);
        } else {
          throw err;
        }
      }

      if (
        response?.status === 200 ||
        response?.status === 201 ||
        response?.data?.status_code === 200 ||
        response?.data?.statusCode === 200 ||
        response?.data?.status === true
      ) {
        const currentFilter = getState()?.students?.activeFilter || "ALL";
        dispatch(getStudentList({ force: true, filter: currentFilter }));
        return response?.data?.data || response?.data || payload;
      } else {
        const errors = errorHandler(response);
        return rejectWithValue(errors);
      }
    } catch (error) {
      console.warn("Backend add student endpoint error:", error);
      const errors = errorHandler(error);
      return rejectWithValue({
        ...errors,
        status: error?.response?.status,
        rawMessage:
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message,
      });
    }
  }
);

// 3. UPDATE STUDENT (Endpoint: /student/update/{id})
export const updateStudent = createAsyncThunk(
  "students/updateStudent",
  async ({ id, data }, { rejectWithValue, dispatch, getState }) => {
    try {
      const payload = {
        name: data.name || data.studentName || "",
        email: data.email || data.studentEmail || "",
        phone: data.phone || data.studentPhone || "",
      };

      let response;
      try {
        response = await api.put(`/student/update/${id}`, payload);
      } catch (err) {
        const status = err?.response?.status;
        if (status === 405) {
          response = await api.post(`/student/update/${id}`, payload);
        } else if (status === 400 || status === 500) {
          try {
            response = await api.put(`/student/update/${id}`, {
              studentName: payload.name,
              studentEmail: payload.email,
              studentPhone: payload.phone,
            });
          } catch (camelErr) {
            throw err;
          }
        } else {
          throw err;
        }
      }

      if (
        response?.status === 200 ||
        response?.status === 201 ||
        response?.data?.status === true ||
        response?.data?.statusCode === 200 ||
        response?.data?.status_code === 200
      ) {
        const currentFilter = getState()?.students?.activeFilter || "ALL";
        dispatch(getStudentList({ force: true, filter: currentFilter }));
        return response?.data?.data || response?.data || { id, ...payload };
      } else {
        const errors = errorHandler(response);
        return rejectWithValue(errors);
      }
    } catch (error) {
      console.warn("Backend update student endpoint error:", error);
      const errors = errorHandler(error);
      return rejectWithValue({
        ...errors,
        status: error?.response?.status,
        rawMessage:
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message,
      });
    }
  }
);

// 4. DELETE STUDENT (Endpoint: /student/delete/{id})
export const deleteStudent = createAsyncThunk(
  "students/deleteStudent",
  async (id, { rejectWithValue, dispatch, getState }) => {
    try {
      let response;
      try {
        response = await api.delete(`/student/delete/${id}`);
      } catch (err) {
        if (err?.response?.status === 405) {
          response = await api.post(`/student/delete/${id}`);
        } else {
          throw err;
        }
      }

      if (
        response?.status === 200 ||
        response?.status === 204 ||
        response?.data?.status === true ||
        response?.data?.statusCode === 200 ||
        response?.data?.status_code === 200
      ) {
        const currentFilter = getState()?.students?.activeFilter || "ALL";
        dispatch(getStudentList({ force: true, filter: currentFilter }));
        return id;
      } else {
        const errors = errorHandler(response);
        return rejectWithValue(errors);
      }
    } catch (error) {
      console.warn("Backend delete student endpoint error:", error);
      const errors = errorHandler(error);
      return rejectWithValue({
        ...errors,
        status: error?.response?.status,
        rawMessage:
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message,
      });
    }
  }
);

const initialState = {
  loading: false,
  hasLoaded: false,
  activeFilter: "ALL",
  error: null,
  studentList: [],
  totalRecords: 0,
};

const StudentSlice = createSlice({
  name: "students",
  initialState,
  reducers: {
    clearStudentList: (state) => {
      state.studentList = [];
      state.totalRecords = 0;
      state.loading = false;
      state.error = null;
    },
    addStudentItem: (state, action) => {
      state.studentList.unshift(action.payload);
      state.totalRecords = state.studentList.length;
    },
    updateStudentItem: (state, action) => {
      const targetId =
        action.payload.id ?? action.payload.studentId ?? action.payload.student_id;
      const index = state.studentList.findIndex(
        (item) =>
          String(item.id ?? item.studentId ?? item.student_id) === String(targetId)
      );
      if (index !== -1) {
        state.studentList[index] = {
          ...state.studentList[index],
          ...action.payload,
        };
      }
    },
    deleteStudentItem: (state, action) => {
      state.studentList = state.studentList.filter(
        (item) =>
          String(item.id ?? item.studentId ?? item.student_id) !==
          String(action.payload)
      );
      state.totalRecords = state.studentList.length;
    },
  },
  extraReducers: (builder) => {
    builder
      // GET
      .addCase(getStudentList.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        if (action.meta?.arg?.filter) {
          state.activeFilter = action.meta.arg.filter;
        }
      })
      .addCase(getStudentList.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.hasLoaded = true;
        const items = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.students)
            ? payload.students
            : Array.isArray(payload?.studentList)
              ? payload.studentList
              : Array.isArray(payload?.content)
                ? payload.content
                : Array.isArray(payload?.result)
                  ? payload.result
                  : Array.isArray(payload)
                    ? payload
                    : [];
        state.studentList = items;
        state.totalRecords =
          typeof payload?.totalRecords === "number"
            ? payload.totalRecords
            : typeof payload?.totalStudents === "number"
              ? payload.totalStudents
              : items.length;
        state.error = null;
      })
      .addCase(getStudentList.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload || "Failed to fetch students";
      })

      // ADD
      .addCase(addStudent.fulfilled, (state, { payload }) => {
        if (payload?.id || payload?.studentId || payload?.student_id) {
          const targetId = payload.id ?? payload.studentId ?? payload.student_id;
          const exists = state.studentList.some(
            (item) =>
              String(item.id ?? item.studentId ?? item.student_id) ===
              String(targetId)
          );
          if (!exists) {
            state.studentList.unshift(payload);
            state.totalRecords = state.studentList.length;
          }
        }
      })

      // UPDATE
      .addCase(updateStudent.fulfilled, (state, { payload }) => {
        if (payload?.id || payload?.studentId || payload?.student_id) {
          const targetId = payload.id ?? payload.studentId ?? payload.student_id;
          const index = state.studentList.findIndex(
            (item) =>
              String(item.id ?? item.studentId ?? item.student_id) ===
              String(targetId)
          );
          if (index !== -1) {
            state.studentList[index] = {
              ...state.studentList[index],
              ...payload,
            };
          }
        }
      })

      // DELETE
      .addCase(deleteStudent.fulfilled, (state, { payload }) => {
        if (payload !== undefined && payload !== null) {
          state.studentList = state.studentList.filter(
            (item) =>
              String(item.id ?? item.studentId ?? item.student_id) !==
              String(payload)
          );
          state.totalRecords = state.studentList.length;
        }
      });
  },
});

export const {
  clearStudentList,
  addStudentItem,
  updateStudentItem,
  deleteStudentItem,
} = StudentSlice.actions;

export default StudentSlice.reducer;
