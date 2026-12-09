import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../store/Api";
import errorHandler from "../store/ErrorHandler";

const extractEntityArray = (payload, extraKeys = []) => {
  const keys = ["data", ...extraKeys, "content", "result"];
  for (const key of keys) {
    if (Array.isArray(payload?.[key])) return payload[key];
  }
  if (Array.isArray(payload)) return payload;
  return null;
};

const isEntityActive = (item) =>
  item?.status === 1 ||
  item?.status === "1" ||
  item?.status === true ||
  item?.isActive === 1 ||
  item?.isActive === "1" ||
  item?.isActive === true;

const isOrganizationApproved = (item) =>
  item?.adminApprove === 1 ||
  item?.adminApprove === "1" ||
  item?.adminApprove === true ||
  item?.admin_approve === 1 ||
  item?.admin_approve === "1" ||
  item?.admin_approve === true;

const toCount = (val) => {
  const num = Number(val);
  return Number.isFinite(num) ? num : 0;
};

const pickField = (obj, keys) => {
  if (!obj || typeof obj !== "object") return undefined;
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null) return obj[key];
  }
  return undefined;
};

const STUDENT_KEYS = [
  "students",
  "studentCount",
  "studentsCount",
  "totalStudents",
  "student",
  "studentRegistrations",
];
const TEACHER_KEYS = [
  "teachers",
  "teacherCount",
  "teachersCount",
  "totalTeachers",
  "teacher",
  "teacherRegistrations",
];
const COMPANY_KEYS = [
  "companies",
  "companyCount",
  "companiesCount",
  "totalCompanies",
  "company",
  "organisations",
  "organisation",
  "organizations",
  "organization",
  "organisationCount",
  "organizationCount",
  "companyRegistrations",
];
const PERIOD_LABEL_KEYS = [
  "week",
  "weekLabel",
  "week_label",
  "weekName",
  "week_name",
  "month",
  "monthLabel",
  "month_label",
  "monthName",
  "month_name",
  "monthYear",
  "yearMonth",
  "year",
  "yearLabel",
  "year_label",
  "yearName",
  "label",
  "name",
  "period",
  "date",
  "day",
];

const DEFAULT_PREFIX_BY_PERIOD = {
  weekly: "Week",
  monthly: "Month",
  yearly: "Year",
};

const normalizeRegistrationGraphData = (payload, period = "weekly") => {
  const prefix = DEFAULT_PREFIX_BY_PERIOD[period] || "Period";
  const root =
    payload?.data !== undefined && payload?.data !== null
      ? payload.data
      : payload;

  const listCandidate = extractEntityArray(payload, [
    "weeklyData",
    "monthlyData",
    "yearlyData",
    "weeks",
    "months",
    "years",
    "graph",
    "series",
    "registrations",
  ]);
  const arr = Array.isArray(root) ? root : listCandidate;

  if (Array.isArray(arr)) {
    return arr.map((item, idx) => {
      const rawLabel = pickField(item, PERIOD_LABEL_KEYS);
      const numLabel =
        item?.weekNumber ??
        item?.week_number ??
        item?.monthNumber ??
        item?.month_number ??
        item?.yearNumber ??
        item?.year_number;
      const label = rawLabel
        ? String(rawLabel)
        : numLabel !== undefined
        ? `${prefix}${numLabel}`
        : `${prefix}${idx + 1}`;
      return {
        label,
        students: toCount(pickField(item, STUDENT_KEYS)),
        teachers: toCount(pickField(item, TEACHER_KEYS)),
        companies: toCount(pickField(item, COMPANY_KEYS)),
      };
    });
  }

  if (root && typeof root === "object") {
    const labels =
      root.labels ||
      root.weeks ||
      root.months ||
      root.years ||
      root.weekLabels ||
      root.monthLabels ||
      root.yearLabels;
    const studentsArr = pickField(root, STUDENT_KEYS);
    const teachersArr = pickField(root, TEACHER_KEYS);
    const companiesArr = pickField(root, COMPANY_KEYS);

    if (
      Array.isArray(labels) ||
      Array.isArray(studentsArr) ||
      Array.isArray(teachersArr) ||
      Array.isArray(companiesArr)
    ) {
      const len = Math.max(
        Array.isArray(labels) ? labels.length : 0,
        Array.isArray(studentsArr) ? studentsArr.length : 0,
        Array.isArray(teachersArr) ? teachersArr.length : 0,
        Array.isArray(companiesArr) ? companiesArr.length : 0
      );
      return Array.from({ length: len }, (_, idx) => ({
        label: labels?.[idx] ? String(labels[idx]) : `${prefix}${idx + 1}`,
        students: toCount(Array.isArray(studentsArr) ? studentsArr[idx] : 0),
        teachers: toCount(Array.isArray(teachersArr) ? teachersArr[idx] : 0),
        companies: toCount(Array.isArray(companiesArr) ? companiesArr[idx] : 0),
      }));
    }

    const entries = Object.entries(root).filter(
      ([, val]) => val && typeof val === "object" && !Array.isArray(val)
    );
    if (entries.length > 0) {
      return entries.map(([key, val]) => ({
        label: String(pickField(val, PERIOD_LABEL_KEYS) ?? key),
        students: toCount(pickField(val, STUDENT_KEYS)),
        teachers: toCount(pickField(val, TEACHER_KEYS)),
        companies: toCount(pickField(val, COMPANY_KEYS)),
      }));
    }
  }

  return [];
};

const fetchTwoBucketCounts = async ({
  primaryUrl,
  secondaryUrl,
  fallbackUrl,
  extraKeys,
  isPrimary = isEntityActive,
}) => {
  const [primaryRes, secondaryRes] = await Promise.allSettled([
    api.get(primaryUrl),
    api.get(secondaryUrl),
  ]);

  const primaryList =
    primaryRes.status === "fulfilled"
      ? extractEntityArray(primaryRes.value?.data, extraKeys)
      : null;
  const secondaryList =
    secondaryRes.status === "fulfilled"
      ? extractEntityArray(secondaryRes.value?.data, extraKeys)
      : null;

  if (primaryList !== null && secondaryList !== null) {
    return {
      primary: primaryList.length,
      secondary: secondaryList.length,
    };
  }

  // Fallback: derive counts from full list
  const allRes = await api.get(fallbackUrl);
  const allList = extractEntityArray(allRes?.data, extraKeys);
  if (allList !== null) {
    const primary = allList.filter(isPrimary).length;
    return {
      primary,
      secondary: allList.length - primary,
    };
  }

  return null;
};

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

const REGISTRATION_GRAPH_ENDPOINTS = {
  weekly: "/superadmin/registration-graph/weekly",
  monthly: "/superadmin/registration-graph/monthly",
  yearly: "/superadmin/registration-graph/yearly",
};

export const fetchRegistrationGraph = createAsyncThunk(
  "dashboards/registrationGraph",
  async (period = "weekly", { rejectWithValue }) => {
    const safePeriod = REGISTRATION_GRAPH_ENDPOINTS[period] ? period : "weekly";
    try {
      const response = await api.get(REGISTRATION_GRAPH_ENDPOINTS[safePeriod]);
      if (
        response?.status === 200 ||
        response?.data?.statusCode === 200 ||
        response?.data?.status_code === 200 ||
        response?.data?.status === true ||
        Array.isArray(response?.data)
      ) {
        return {
          period: safePeriod,
          data: normalizeRegistrationGraphData(response.data, safePeriod),
        };
      }
      return rejectWithValue({
        period: safePeriod,
        ...errorHandler(response),
      });
    } catch (err) {
      return rejectWithValue({
        period: safePeriod,
        ...errorHandler(err),
      });
    }
  }
);

export const fetchTeacherStatusCounts = createAsyncThunk(
  "dashboards/teacherStatusCounts",
  async (_, { rejectWithValue }) => {
    try {
      const counts = await fetchTwoBucketCounts({
        primaryUrl: "/teacher/active-list",
        secondaryUrl: "/teacher/inactive-list",
        fallbackUrl: "/teacher/list",
        extraKeys: ["teachers", "teacherList"],
      });
      if (counts) {
        return {
          active: counts.primary,
          inactive: counts.secondary,
        };
      }
      return rejectWithValue({ message: "Unable to parse teacher counts." });
    } catch (err) {
      return rejectWithValue(errorHandler(err));
    }
  }
);

export const fetchStudentStatusCounts = createAsyncThunk(
  "dashboards/studentStatusCounts",
  async (_, { rejectWithValue }) => {
    try {
      const counts = await fetchTwoBucketCounts({
        primaryUrl: "/student/active",
        secondaryUrl: "/student/inactive",
        fallbackUrl: "/student/list",
        extraKeys: ["students", "studentList"],
      });
      if (counts) {
        return {
          active: counts.primary,
          inactive: counts.secondary,
        };
      }
      return rejectWithValue({ message: "Unable to parse student counts." });
    } catch (err) {
      return rejectWithValue(errorHandler(err));
    }
  }
);

export const fetchOrganizationApprovalCounts = createAsyncThunk(
  "dashboards/organizationApprovalCounts",
  async (_, { rejectWithValue }) => {
    try {
      const counts = await fetchTwoBucketCounts({
        primaryUrl: "/company/admin-approved",
        secondaryUrl: "/company/pending-approval",
        fallbackUrl: "/company/list",
        extraKeys: ["companies", "companyList"],
        isPrimary: isOrganizationApproved,
      });
      if (counts) {
        return {
          approved: counts.primary,
          pending: counts.secondary,
        };
      }
      return rejectWithValue({
        message: "Unable to parse organisation approval counts.",
      });
    } catch (err) {
      return rejectWithValue(errorHandler(err));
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
  registrationGraphLoading: false,
  registrationGraphError: null,
  registrationGraphByPeriod: {
    weekly: [],
    monthly: [],
    yearly: [],
  },
  teacherStatusLoading: false,
  teacherStatusError: null,
  teacherStatus: {
    active: 0,
    inactive: 0,
  },
  studentStatusLoading: false,
  studentStatusError: null,
  studentStatus: {
    active: 0,
    inactive: 0,
  },
  organizationApprovalLoading: false,
  organizationApprovalError: null,
  organizationApproval: {
    approved: 0,
    pending: 0,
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
      .addCase(fetchRegistrationGraph.pending, (state) => {
        state.registrationGraphLoading = true;
        state.registrationGraphError = null;
      })
      .addCase(fetchRegistrationGraph.fulfilled, (state, { payload }) => {
        state.registrationGraphLoading = false;
        state.registrationGraphError = null;
        const period = payload?.period || "weekly";
        state.registrationGraphByPeriod[period] = Array.isArray(payload?.data)
          ? payload.data
          : [];
      })
      .addCase(fetchRegistrationGraph.rejected, (state, { payload }) => {
        state.registrationGraphLoading = false;
        state.registrationGraphError =
          payload?.message || "Failed to load registration graph data.";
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
      })
      .addCase(fetchStudentStatusCounts.pending, (state) => {
        state.studentStatusLoading = true;
        state.studentStatusError = null;
      })
      .addCase(fetchStudentStatusCounts.fulfilled, (state, { payload }) => {
        state.studentStatusLoading = false;
        state.studentStatusError = null;
        state.studentStatus = {
          active: Number(payload?.active ?? 0),
          inactive: Number(payload?.inactive ?? 0),
        };
      })
      .addCase(fetchStudentStatusCounts.rejected, (state, { payload }) => {
        state.studentStatusLoading = false;
        state.studentStatusError =
          payload?.message || "Failed to load student status counts.";
      })
      .addCase(fetchOrganizationApprovalCounts.pending, (state) => {
        state.organizationApprovalLoading = true;
        state.organizationApprovalError = null;
      })
      .addCase(fetchOrganizationApprovalCounts.fulfilled, (state, { payload }) => {
        state.organizationApprovalLoading = false;
        state.organizationApprovalError = null;
        state.organizationApproval = {
          approved: Number(payload?.approved ?? 0),
          pending: Number(payload?.pending ?? 0),
        };
      })
      .addCase(fetchOrganizationApprovalCounts.rejected, (state, { payload }) => {
        state.organizationApprovalLoading = false;
        state.organizationApprovalError =
          payload?.message || "Failed to load organisation approval counts.";
      });
  },
});

export default DashBoardSlice.reducer;