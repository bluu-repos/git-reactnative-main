import { NetworkService } from "./NetworkService"

export class AppointmentsService {
    constructor() {
        this.network = new NetworkService()
    }
    create = (params) => {
        return this.network.post(this.network.endpoints.appointments, params)
    }
    list = (params) => {
        return this.network.get(this.network.endpoints.appointments, params)
    }
    show = (id) => {
        return this.network.get(`${this.network.endpoints.appointments}/${id}`)
    }
    delete = (id) => {
        return this.network.delete(`${this.network.endpoints.appointments}/${id}`)
    }
    update = (id, params) => {
        return this.network.put(`${this.network.endpoints.appointments}/${id}`, params)
    }
    pillarsConcluded = () => {
        return this.network.get(`${this.network.endpoints.appointments}/pillars-concluded`)
    }
}