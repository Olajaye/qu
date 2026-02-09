
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import type { RootStoreState, AppDispatch } from "./index";

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootStoreState> = useSelector;
