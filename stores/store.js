
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStore, combineReducers } from 'redux'
import { persistReducer, persistStore } from 'redux-persist';
import SessionReducer from './reducers/SessionReducer';
import UserInfoReducer from './reducers/UserInfoReducer';
import AuthTokenReducer from './reducers/AuthTokenReducer';
const pkg = require('../app.json')
// const storage = FSStorage();
const config = {
    key: `${pkg.expo.name}_ROOT`,
    storage: AsyncStorage
}

const reducer = persistReducer(config, combineReducers({ SessionReducer, UserInfoReducer, AuthTokenReducer }));
const store = createStore(reducer)
const persistor = persistStore(store)

export { store, persistor };
