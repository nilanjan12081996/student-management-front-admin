import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../store/Api";
import errorHandler from "../store/ErrorHandler";

const extractTeacherArray = (payload) => {
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.teachers)) return payload.teachers;
  if (Array.isArray(payload?.teacherList)) return payload.teacherList;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.result)) return payload.result;
  if (Array.isArray(payload)) return payload;
  return null;
};

const isTeacherActive = (item) =>
  item?.status === 1 ||
  item?.status === "1" ||
  item?.status === true ||
  item?.isActive === 1 ||
  item?.isActive === "1" ||
  item?.isActive === true;

export const dashboardCards = createAsyncThunk(
  "dashboards/superadminCounts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/superadmin/counts");
      if (
        response?.status === 200 ||
        response?.data?.statusCode === 200 ||
        response?.data?.status_code === 200 ||
        response?.data?.status === true
      ) {
        return response.data;
      } else {
        const errors = errorHandler(response);
        return rejectWithValue(errors);
      }
    } catch (err) {
      const errors = errorHandler(err);
      return rejectWithValue(errors);
    }
  }
);

export const fetchTeacherStatusCounts = createAsyncThunk(
  "dashboards/teacherStatusCounts",
  async (_, { rejectWithValue }) => {
    try {
      const [activeRes, inactiveRes] = await Promise.allSettled([
        api.get("/teacher/active-list"),
        api.get("/teacher/inactive-list"),
      ]);

      const activeList =
        activeRes.status === "fulfilled"
          ? extractTeacherArray(activeRes.value?.data)
          : null;
      const inactiveList =
        inactiveRes.status === "fulfilled"
          ? extractTeacherArray(inactiveRes.value?.data)
          : null;

      if (activeList !== null && inactiveList !== null) {
        return {
          active: activeList.length,
          inactive: inactiveList.length,
        };
      }

      // Fallback: derive active/inactive counts from full teacher list
      const allRes = await api.get("/teacher/list");
      const allList = extractTeacherArray(allRes?.data);
      if (allList !== null) {
        const active = allList.filter(isTeacherActive).length;
        const inactive = allList.length - active;
        return { active, inactive };
      }

      return rejectWithValue({ message: "Unable to parse teacher counts." });
    } catch (err) {
      const errors = errorHandler(err);
      return rejectWithValue(errors);
    }
  }
);

const initialState = {
  loading: false,
  error: null,
  message: null,
  dashboardData: null,
  counts: {
    totalStudents: 0,
    totalTeachers: 0,
    totalCompanies: 0,
  },
  teacherStatusLoading: false,
  teacherStatusError: null,
  teacherStatus: {
    active: 0,
    inactive: 0,
  },
};

const DashBoardSlice = createSlice({
  name: "dashboards",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(dashboardCards.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(dashboardCards.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.error = null;
        state.dashboardData = payload;
        state.message = payload?.message || null;
        const data = payload?.data || payload || {};
        state.counts = {
          totalStudents: Number(data?.totalStudents ?? payload?.totalStudents ?? 0),
          totalTeachers: Number(data?.totalTeachers ?? payload?.totalTeachers ?? 0),
          totalCompanies: Number(data?.totalCompanies ?? payload?.totalCompanies ?? 0),
        };
      })
      .addCase(dashboardCards.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = true;
        state.message =
          payload?.message || "Something went wrong. Try again later.";
      })
      .addCase(fetchTeacherStatusCounts.pending, (state) => {
        state.teacherStatusLoading = true;
        state.teacherStatusError = null;
      })
      .addCase(fetchTeacherStatusCounts.fulfilled, (state, { payload }) => {
        state.teacherStatusLoading = false;
        state.teacherStatusError = null;
        state.teacherStatus = {
          active: Number(payload?.active ?? 0),
          inactive: Number(payload?.inactive ?? 0),
        };
      })
      .addCase(fetchTeacherStatusCounts.rejected, (state, { payload }) => {
        state.teacherStatusLoading = false;
        state.teacherStatusError =
          payload?.message || "Failed to load teacher status counts.";
      });
  },
});

export default DashBoardSlice.reducer;