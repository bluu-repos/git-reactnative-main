import { NetworkService } from "./NetworkService"

export class MissionsService {
    constructor() {
        this.network = new NetworkService()
    }
    create = (params) => {
        return this.network.post(this.network.endpoints.missions, params)
    }
    list = (params) => {
        return this.network.get(this.network.endpoints.missions, params)
    }
    show = (id) => {
        return this.network.get(`${this.network.endpoints.missions}/${id}`)
    }
    delete = (id) => {
        return this.network.delete(`${this.network.endpoints.missions}/${id}`)
    }
    update = (id, params) => {
        return this.network.put(`${this.network.endpoints.missions}/${id}`, params)
    }
    listFree = (params) => {
        return this.network.get(`${this.network.endpoints.missions}/free`, params)
    }
    summary = (params) => {
        return this.network.get(`${this.network.endpoints.missions}/summary`, params)
    }
}