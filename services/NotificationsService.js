import { NetworkService } from "./NetworkService"

export class NotificationsService {
    constructor() {
        this.network = new NetworkService()
    }
    create = (params) => {
        return this.network.post(this.network.endpoints.notifications, params)
    }
    list = (params) => {
        return this.network.get(this.network.endpoints.notifications, params)
    }
    show = (id) => {
        return this.network.get(`${this.network.endpoints.notifications}/${id}`)
    }
    delete = (id) => {
        return this.network.delete(`${this.network.endpoints.notifications}/${id}`)
    }
    update = (id, params) => {
        return this.network.put(`${this.network.endpoints.notifications}/${id}`, params)
    }
    settings = (key, params) => {
        return this.network.put(`${this.network.endpoints.notificationSettings}/${key}`, params)
    }
}