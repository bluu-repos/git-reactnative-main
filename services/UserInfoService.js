import { store } from "../stores/store";
export default class UserInfoService {
    constructor() { }

    getUserInfo = () => {
        return store.getState().UserInfoReducer
    }

    saveInfo = (params) => {
        store.dispatch({ type: 'SAVE_USER_INFO', params: params })
    }

    updateInfo = (params) => {
        store.dispatch({ type: 'UPDATE_USER_INFO', params: params })
    }

    updateMissionsStatusFilter = (item) => {
        let ui = this.getUserInfo()
        let params = {
            ...ui,
            missionsFilters: {
                ...ui?.missionsFilters,
                progress: item.key,
            }
        }
        this.updateInfo(params)
        this.saveMissionsFiltersCount()
    }

    updateMissionsPillarsFilters = (items) => {
        let ui = this.getUserInfo()
        let params = {
            ...ui,
            missionsFilters: {
                ...ui?.missionsFilters,
                pillars: items,
            }
        }
        this.updateInfo(params)
        this.saveMissionsFiltersCount()
    }

    saveMissionsFiltersCount = () => {
        let ui = this.getUserInfo()
        let count = 0
        if (ui?.missionsFilters?.progress && ui?.missionsFilters?.pillars.length) {
            count = 2
        } else if (ui?.missionsFilters?.progress || ui?.missionsFilters?.pillars.length) {
            count = 1
        }

        let params = {
            ...ui,
            missionsFilters: {
                ...ui?.missionsFilters,
                count
            }
        }
        this.updateInfo(params)
    }

    clearMissionsFilters = () => {
        let ui = this.getUserInfo()
        let params = {
            ...ui,
            missionsFilters: {
                progress: '',
                pillars: [],
                count: 0
            }
        }
        this.updateInfo(params)
    }
}