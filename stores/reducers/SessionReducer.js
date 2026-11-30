const initialState = null
export default function SessionReducer(state = null, action) {
    switch (action.type) {
        case 'SAVE_SESSION':
            return {...action.params }
        case 'DESTROY_SESSION':
            return initialState
        case 'UPDATE_SESSION':
            return {...state, ...action.params }
        default:
            return state
    }
}