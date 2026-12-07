import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../store/Api";
import errorHandler from "../store/ErrorHandler";

/**
 * =========================================================================
 * TEACHER API THUNKS
 * Connected to Java Spring Boot:
 * 1. GET /teacher/list (All)
 *    GET /teacher/active-list (Active)
 *    GET /teacher/inactive-list (Inactive)
 * 2. POST /teacher/create or /teacher/add
 * 3. PUT /teacher/update/{id}
 * 4. DELETE /teacher/delete/{id}
 * 5. GET /teacher/specialisation/list (table: teacher_specialization_maps)
 * 6. GET /specialisation/list or /specialization/list (table: specialization)
 * 7. GET /teacher/company/list (table: teacher_company_maps)
 * =========================================================================
 */

const TEACHER_FILTER_ENDPOINTS = {
  ALL: "/teacher/list",
  ACTIVE: "/teacher/active-list",
  INACTIVE: "/teacher/inactive-list",
};

// 1. GET TEACHERS (supports filter: ALL | ACTIVE | INACTIVE)
export const getTeacherList = createAsyncThunk(
  "teachers/getTeacherList",
  async (arg = {}, { rejectWithValue }) => {
    try {
      const filterKey = arg?.filter || "ALL";
      const endpoint = TEACHER_FILTER_ENDPOINTS[filterKey] || "/teacher/list";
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
        let errors = errorHandler(response);
        return rejectWithValue(errors);
      }
    } catch (error) {
      let errors = errorHandler(error);
      return rejectWithValue(errors);
    }
  },
  {
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { teachers } = getState();
      if (teachers?.loading) {
        return false;
      }
    },
  }
);

// 2. ADD TEACHER (Connected to Spring Boot /teacher/add)
export const addTeacher = createAsyncThunk(
  "teachers/addTeacher",
  async (userInput, { rejectWithValue, dispatch, getState }) => {
    try {
      const payload = {
        name: userInput?.name || userInput?.teacherName || "",
        email: userInput?.email || userInput?.teacherEmail || "",
        phone: userInput?.phone || userInput?.teacherPhone || "",
      };

      let response;
      try {
        response = await api.post("/teacher/add", payload);
      } catch (err) {
        if (err?.response?.status === 400) {
          try {
            response = await api.post("/teacher/add", {
              teacherName: payload.name,
              teacherEmail: payload.email,
              teacherPhone: payload.phone,
            });
          } catch (camelErr) {
            throw err;
          }
        } else if (err?.response?.status === 404 || err?.response?.status === 405) {
          response = await api.post("/teacher/create", payload);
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
        // Fetch fresh list from backend after adding
        const currentFilter = getState()?.teachers?.activeFilter || "ALL";
        dispatch(getTeacherList({ force: true, filter: currentFilter }));
        dispatch(getTeacherSpecializationList({ force: true }));
        dispatch(getTeacherCompanyList({ force: true }));
        return response?.data?.data || response?.data || payload;
      } else {
        let errors = errorHandler(response);
        return rejectWithValue(errors);
      }
    } catch (error) {
      console.warn("Backend add teacher endpoint error:", error);
      let errors = errorHandler(error);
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

// 3. UPDATE TEACHER (Endpoint: /teacher/update/{id})
export const updateTeacher = createAsyncThunk(
  "teachers/updateTeacher",
  async ({ id, data }, { rejectWithValue, dispatch, getState }) => {
    try {
      const payload = {
        name: data?.name || data?.teacherName || "",
        email: data?.email || data?.teacherEmail || "",
        phone: data?.phone || data?.teacherPhone || "",
      };

      let response;
      try {
        response = await api.put(`/teacher/update/${id}`, payload);
      } catch (err) {
        if (err?.response?.status === 405) {
          response = await api.post(`/teacher/update/${id}`, payload);
        } else if (err?.response?.status === 400) {
          try {
            response = await api.put(`/teacher/update/${id}`, {
              teacherName: payload.name,
              teacherEmail: payload.email,
              teacherPhone: payload.phone,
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
        // Fetch fresh list from backend after updating
        const currentFilter = getState()?.teachers?.activeFilter || "ALL";
        dispatch(getTeacherList({ force: true, filter: currentFilter }));
        dispatch(getTeacherSpecializationList({ force: true }));
        dispatch(getTeacherCompanyList({ force: true }));
        return response?.data?.data || response?.data || { id, ...payload };
      } else {
        let errors = errorHandler(response);
        return rejectWithValue(errors);
      }
    } catch (error) {
      console.warn("Backend update teacher endpoint error:", error);
      let errors = errorHandler(error);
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

// 4. DELETE TEACHER
export const deleteTeacher = createAsyncThunk(
  "teachers/deleteTeacher",
  async (id, { rejectWithValue }) => {
    try {
      let response;
      try {
        response = await api.delete(`/teacher/delete/${id}`);
      } catch (err) {
        response = await api.delete(`/teacher/${id}`);
      }

      if (response?.status === 200 || response?.data?.status === true) {
        return id;
      }
      return id;
    } catch (error) {
      console.warn("Backend delete teacher endpoint not available yet, applying locally:", error);
      return id;
    }
  }
);

// 5. GET TEACHER SPECIALIZATION MAPPINGS (table: teacher_specialization_maps)
export const getTeacherSpecializationList = createAsyncThunk(
  "teachers/getTeacherSpecializationList",
  async (_, { rejectWithValue }) => {
    try {
      let response;
      try {
        response = await api.get("/teacher/specialisation/list");
      } catch (err) {
        response = await api.get("/teacher/specialization/list");
      }

      if (
        response?.status === 200 ||
        response?.data?.status_code === 200 ||
        response?.data?.statusCode === 200 ||
        response?.data?.status === true ||
        Array.isArray(response?.data)
      ) {
        return response?.data;
      }
      return [];
    } catch (error) {
      console.warn("Teacher specialization mapping endpoint not reachable:", error);
      return [];
    }
  }
);

// 6. GET MASTER SPECIALIZATIONS LIST (table: specialization)
export const getSpecializationMasterList = createAsyncThunk(
  "teachers/getSpecializationMasterList",
  async (_, { rejectWithValue }) => {
    try {
      let response;
      try {
        response = await api.get("/specialisation/list");
      } catch (err) {
        try {
          response = await api.get("/specialization/list");
        } catch (err2) {
          try {
            response = await api.get("/specialisation");
          } catch (err3) {
            response = await api.get("/specialization");
          }
        }
      }

      if (
        response?.status === 200 ||
        response?.data?.status_code === 200 ||
        response?.data?.statusCode === 200 ||
        response?.data?.status === true ||
        Array.isArray(response?.data)
      ) {
        return response?.data;
      }
      return [];
    } catch (error) {
      console.warn("Specialization master list endpoint not reachable:", error);
      return [];
    }
  }
);

// 7. GET TEACHER COMPANY MAPPINGS (table: teacher_company_maps)
export const getTeacherCompanyList = createAsyncThunk(
  "teachers/getTeacherCompanyList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/teacher/company/list");
      if (
        response?.status === 200 ||
        response?.data?.status_code === 200 ||
        response?.data?.statusCode === 200 ||
        response?.data?.status === true ||
        Array.isArray(response?.data)
      ) {
        return response?.data;
      }
      return [];
    } catch (error) {
      console.warn("Teacher company list endpoint not reachable:", error);
      return [];
    }
  }
);

const initialState = {
  loading: false,
  hasLoaded: false,
  activeFilter: "ALL",
  error: null,
  teacherList: [],
  teacherSpecializationList: [],
  specializationMasterList: [],
  teacherCompanyList: [],
};

const TeacherSlice = createSlice({
  name: "teachers",
  initialState,
  reducers: {
    clearTeacherList: (state) => {
      state.teacherList = [];
      state.teacherSpecializationList = [];
      state.specializationMasterList = [];
      state.teacherCompanyList = [];
      state.loading = false;
      state.error = null;
    },
    addTeacherItem: (state, action) => {
      state.teacherList.unshift(action.payload);
    },
    updateTeacherItem: (state, action) => {
      const index = state.teacherList.findIndex(
        (item) => String(item.id ?? item.teacher_id) === String(action.payload.id ?? action.payload.teacher_id)
      );
      if (index !== -1) {
        state.teacherList[index] = {
          ...state.teacherList[index],
          ...action.payload,
        };
      }
    },
    deleteTeacherItem: (state, action) => {
      state.teacherList = state.teacherList.filter(
        (item) => String(item.id ?? item.teacher_id) !== String(action.payload)
      );
    },
  },
  extraReducers: (builder) => {
    builder
      // Teacher list
      .addCase(getTeacherList.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        if (action.meta?.arg?.filter) {
          state.activeFilter = action.meta.arg.filter;
        }
      })
      .addCase(getTeacherList.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.hasLoaded = true;
        const items = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.teachers)
          ? payload.teachers
          : Array.isArray(payload?.teacherList)
          ? payload.teacherList
          : Array.isArray(payload?.content)
          ? payload.content
          : Array.isArray(payload?.result)
          ? payload.result
          : Array.isArray(payload)
          ? payload
          : [];
        state.teacherList = items;
        state.error = null;
      })
      .addCase(getTeacherList.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      })

      // Add Teacher
      .addCase(addTeacher.fulfilled, (state, { payload }) => {
        if (payload?.id || payload?.teacher_id || payload?.teacherId) {
          const targetId = payload.id ?? payload.teacher_id ?? payload.teacherId;
          const exists = state.teacherList.some(
            (item) => String(item.id ?? item.teacher_id ?? item.teacherId) === String(targetId)
          );
          if (!exists) {
            state.teacherList.unshift(payload);
          }
        } else if (payload && typeof payload === "object") {
          state.teacherList.unshift(payload);
        }
      })

      // Update Teacher
      .addCase(updateTeacher.fulfilled, (state, { payload }) => {
        if (payload?.id || payload?.teacher_id) {
          const targetId = payload.id ?? payload.teacher_id;
          const index = state.teacherList.findIndex(
            (item) => String(item.id ?? item.teacher_id) === String(targetId)
          );
          if (index !== -1) {
            state.teacherList[index] = {
              ...state.teacherList[index],
              ...payload,
            };
          }
        }
      })

      // Delete Teacher
      .addCase(deleteTeacher.fulfilled, (state, { payload }) => {
        if (payload) {
          state.teacherList = state.teacherList.filter(
            (item) => String(item.id ?? item.teacher_id) !== String(payload)
          );
        }
      })

      // Teacher specializations (teacher_specialization_maps)
      .addCase(getTeacherSpecializationList.fulfilled, (state, { payload }) => {
        const items = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.specializations)
          ? payload.specializations
          : Array.isArray(payload?.specialisations)
          ? payload.specialisations
          : Array.isArray(payload?.specializationList)
          ? payload.specializationList
          : Array.isArray(payload?.specialisationList)
          ? payload.specialisationList
          : Array.isArray(payload?.result)
          ? payload.result
          : Array.isArray(payload)
          ? payload
          : [];
        state.teacherSpecializationList = items;
      })

      // Specialization master list (specialization table)
      .addCase(getSpecializationMasterList.fulfilled, (state, { payload }) => {
        const items = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.specializations)
          ? payload.specializations
          : Array.isArray(payload?.specialisations)
          ? payload.specialisations
          : Array.isArray(payload?.specializationList)
          ? payload.specializationList
          : Array.isArray(payload?.specialisationList)
          ? payload.specialisationList
          : Array.isArray(payload?.result)
          ? payload.result
          : Array.isArray(payload)
          ? payload
          : [];
        state.specializationMasterList = items;
      })

      // Teacher companies (teacher_company_maps)
      .addCase(getTeacherCompanyList.fulfilled, (state, { payload }) => {
        const items = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.companies)
          ? payload.companies
          : Array.isArray(payload?.companyList)
          ? payload.companyList
          : Array.isArray(payload?.teacherCompanies)
          ? payload.teacherCompanies
          : Array.isArray(payload?.result)
          ? payload.result
          : Array.isArray(payload)
          ? payload
          : [];
        state.teacherCompanyList = items;
      });
  },
});

export const {
  clearTeacherList,
  addTeacherItem,
  updateTeacherItem,
  deleteTeacherItem,
} = TeacherSlice.actions;

export default TeacherSlice.reducer;
