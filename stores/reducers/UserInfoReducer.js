const initialState = {
  missionsFilters: {
    progress: "",
    pillars: [],
    count: 0,
  },
  firstTime: [],
};
export default function UserInfoReducer(state = initialState, action) {
  switch (action.type) {
    case "SAVE_USER_INFO":
      return { ...action.params };
    case "DESTROY_USER_INFO":
      return { ...initialState };
    case "UPDATE_USER_INFO":
      return { ...state, ...action.params };
    default:
      return state;
  }
}
