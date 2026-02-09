import {
  configureStore,
  combineReducers,
  Reducer,
  UnknownAction,
} from "@reduxjs/toolkit";
import {
  persistStore,
  persistReducer,
  FLUSH,
  REGISTER,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
} from "redux-persist";

import { setupListeners } from "@reduxjs/toolkit/query";
import storage from "redux-persist/lib/storage";
import { authApi } from "@/api/auth";
import userReducer from "@/store/userSlice";
import { gigApi } from "@/api/gig";
import { commonApi } from "@/api/common";
import { userApi } from "@/api/user";
import { adminApi } from "@/api/admin";
import { orderApi } from "@/api/order";
import { customOfferApi } from "@/api/customOffer";

const persistConfig = {
  key: "root",
  version: 1,
  storage,
};

const combinedReducer = combineReducers({
  // ✅ Add your reducers here
  user: userReducer,
  [authApi.reducerPath]: authApi.reducer,
  [gigApi.reducerPath]: gigApi.reducer,
  [commonApi.reducerPath]: commonApi.reducer,
  [userApi.reducerPath]: userApi.reducer,
  [adminApi.reducerPath]: adminApi.reducer,
  [orderApi.reducerPath]: orderApi.reducer,
  [customOfferApi.reducerPath]: customOfferApi.reducer,
});

const rootReducer: Reducer = (state, action: UnknownAction) => {
  return combinedReducer(state, action);
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  devTools: process.env.NODE_ENV !== "production",
  middleware: (gDM) =>
    gDM({
      serializableCheck: {
        ignoredActions: [FLUSH, REGISTER, REHYDRATE, PAUSE, PERSIST, PURGE],
      },
    }).concat(
      authApi.middleware,
      gigApi.middleware,
      userApi.middleware,
      commonApi.middleware,
      adminApi.middleware,
      orderApi.middleware,
      customOfferApi.middleware
    ),
  enhancers: (gDE) => gDE({ autoBatch: { type: "timer", timeout: 100 } }),
});

export type RootStoreState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
setupListeners(store.dispatch);
export let persistor = persistStore(store);
