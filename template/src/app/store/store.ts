import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';
import { appReducer } from '../../features/app/model/appSlice';
import { storageKeys } from '../../shared/storage/storageKeys';
import { persistStorage } from './persistStorage';

const rootReducer = combineReducers({
  app: appReducer,
});

const persistedReducer = persistReducer(
  {
    key: storageKeys.reduxPersistRoot,
    storage: persistStorage,
    version: 1,
    whitelist: ['app'],
  },
  rootReducer,
);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
