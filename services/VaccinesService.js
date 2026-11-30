import { NetworkService } from "./NetworkService"

export class VaccinesService {
    constructor() {
        this.network = new NetworkService()
    }
    create = (params) => {
        return this.network.post(this.network.endpoints.vaccines, params)
    }
    list = (params) => {
        return this.network.get(this.network.endpoints.vaccines, params)
    }
    show = (id) => {
        return this.network.get(`${this.network.endpoints.vaccines}/${id}`)
    }
    delete = (id) => {
        return this.network.delete(`${this.network.endpoints.vaccines}/${id}`)
    }
    update = (id, params) => {
        return this.network.put(`${this.network.endpoints.vaccines}/${id}`, params)
    }
}