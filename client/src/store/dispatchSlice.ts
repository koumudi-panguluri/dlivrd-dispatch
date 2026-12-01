import { createAsyncThunk, createSlice, isAnyOf, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../api';
import { Driver, Optimization, Order } from '../types';

interface DispatchState {
  orders: Order[];
  drivers: Driver[];
  selectedOrderId: string | null;
  selectedDriverId: string | null;
  optimization: Optimization | null;
  loading: boolean;
  busy: boolean;
  error: string | null;
}

const initialState: DispatchState = {
  orders: [], drivers: [], selectedOrderId: null, selectedDriverId: null,
  optimization: null, loading: true, busy: false, error: null,
};

export const fetchAll = createAsyncThunk('dispatch/fetchAll', async () => {
  const [orders, drivers] = await Promise.all([api.orders(), api.drivers()]);
  return { orders, drivers };
});

export const assignOrder = createAsyncThunk(
  'dispatch/assign',
  async ({ orderId, driverId }: { orderId: string; driverId: string }, { dispatch }) => {
    await api.assign(orderId, driverId);
    await dispatch(fetchAll());
  },
);

export const deliverOrder = createAsyncThunk('dispatch/deliver', async (orderId: string, { dispatch }) => {
  await api.deliver(orderId);
  await dispatch(fetchAll());
});

export const optimizeRoute = createAsyncThunk('dispatch/optimize', async (driverId: string, { dispatch }) => {
  const result = await api.optimize(driverId);
  await dispatch(fetchAll());
  return result;
});

export const resetDemo = createAsyncThunk('dispatch/reset', async (_: void, { dispatch }) => {
  await api.reset();
  await dispatch(fetchAll());
});

const slice = createSlice({
  name: 'dispatch',
  initialState,
  reducers: {
    selectOrder(state, action: PayloadAction<string | null>) {
      state.selectedOrderId = state.selectedOrderId === action.payload ? null : action.payload;
      state.selectedDriverId = null;
      state.optimization = null;
    },
    selectDriver(state, action: PayloadAction<string | null>) {
      state.selectedDriverId = state.selectedDriverId === action.payload ? null : action.payload;
      state.selectedOrderId = null;
      if (state.optimization?.driverId !== state.selectedDriverId) state.optimization = null;
    },
    dismissError(state) { state.error = null; },
  },
  extraReducers: (b) => {
    b.addCase(fetchAll.fulfilled, (s, a) => {
      s.orders = a.payload.orders;
      s.drivers = a.payload.drivers;
      s.loading = false;
    });
    b.addCase(fetchAll.rejected, (s, a) => {
      s.loading = false;
      s.error = `Can't reach the dispatch API — ${a.error.message}`;
    });
    b.addCase(optimizeRoute.fulfilled, (s, a) => { s.optimization = a.payload; });
    b.addCase(resetDemo.fulfilled, (s) => {
      s.selectedDriverId = null; s.selectedOrderId = null; s.optimization = null;
    });
    // Shared pending / error handling for the mutating actions.
    const mutations = [assignOrder, deliverOrder, optimizeRoute, resetDemo] as const;
    b.addMatcher(isAnyOf(...mutations.map((t) => t.pending)), (s) => { s.busy = true; s.error = null; });
    b.addMatcher(isAnyOf(...mutations.map((t) => t.fulfilled)), (s) => { s.busy = false; });
    b.addMatcher(isAnyOf(...mutations.map((t) => t.rejected)), (s, a) => {
      s.busy = false;
      s.error = a.error.message ?? 'Something went wrong';
    });
  },
});

export const { selectOrder, selectDriver, dismissError } = slice.actions;
export default slice.reducer;
