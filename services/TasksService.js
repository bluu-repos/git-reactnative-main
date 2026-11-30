import { NetworkService } from "./NetworkService"

export class TasksService {
    constructor() {
        this.network = new NetworkService()
    }
    create = (params) => {
        return this.network.post(this.network.endpoints.tasks, params)
    }
    list = (params) => {
        return this.network.get(this.network.endpoints.tasks, params)
    }
    listGuest = (params) => {
        return this.network.get(this.network.endpoints.tasksGuest, params)
    }
    show = (id) => {
        return this.network.get(`${this.network.endpoints.tasks}/${id}`)
    }
    delete = (id) => {
        return this.network.delete(`${this.network.endpoints.tasks}/${id}`)
    }
    update = (id, params) => {
        return this.network.put(`${this.network.endpoints.tasks}/${id}`, params)
    }
}