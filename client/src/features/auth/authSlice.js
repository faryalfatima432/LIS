
import { createSlice } from "@reduxjs/toolkit";

const savedUser = localStorage.getItem("lisUser");
const savedToken = localStorage.getItem("lisToken");

const initialState = {
  user: savedUser ? JSON.parse(savedUser) : null,
  token: savedToken || null,
  isAuthenticated: Boolean(savedUser && savedToken),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, token } = action.payload;

      state.user = user;
      state.token = token;
      state.isAuthenticated = true;

      localStorage.setItem("lisUser", JSON.stringify(user));
      localStorage.setItem("lisToken", token);
    },

    setUser: (state, action) => {
      state.user = action.payload;
      localStorage.setItem("lisUser", JSON.stringify(action.payload));
    },

    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;

      localStorage.removeItem("lisUser");
      localStorage.removeItem("lisToken");
    },
  },
});

export const { setCredentials, setUser, logout } = authSlice.actions;
export default authSlice.reducer;
