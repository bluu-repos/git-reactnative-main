import { store } from "../stores/store";
export default class SessionService {
  constructor() {}

  getSession() {
    return store.getState().SessionReducer;
  }
  getAuthToken() {
    var data = store.getState().AuthTokenReducer;
    return data?.token;
  }
  saveAuthToken(token) {
    store.dispatch({ type: "SAVE_AUTH_TOKEN", params: { token } });
  }
  saveSession(params) {
    store.dispatch({ type: "SAVE_SESSION", params: params });
  }
  updateSession(params) {
    store.dispatch({ type: "UPDATE_SESSION", params: params });
  }
  clearSession() {
    store.dispatch({ type: "DESTROY_SESSION" });
    // store.dispatch({ type: 'DESTROY_USER_INFO' })
    store.dispatch({ type: "DESTROY_AUTH_TOKEN" });
  }
}
