import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type UserInfo = {
    name: string;
    email: string;
};

export type UserMeta = {
    createdAt: Date | null;
    passwordUpdatedAt: Date | null;
}

export type UserState = {
    profile: UserInfo;
    meta: UserMeta;
    loading: boolean;
};

const initialUserState: UserState = {
    profile: { name: '', email: '' },
    meta: {createdAt:null, passwordUpdatedAt: null},
    loading: false,
};

const UserSlice = createSlice({
    name: 'user',
    initialState: initialUserState,
    reducers: {
        setUserProfile(state, action: PayloadAction<Omit<UserState, 'loading'>>) {
            state.profile = action.payload.profile;
            state.meta = action.payload.meta;
        },
        clearUserProfile(state) {
            state.profile = { name: '', email: ''};
            state.meta = {createdAt:null, passwordUpdatedAt: null}
        },
        setUserInfoLoading(state, action: PayloadAction<boolean>) {
            state.loading = action.payload;
        },
    },
});

export const { setUserProfile, clearUserProfile, setUserInfoLoading } =
    UserSlice.actions;

export default UserSlice.reducer;
