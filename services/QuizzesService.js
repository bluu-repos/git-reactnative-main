import { NetworkService } from "./NetworkService"

export class QuizzesService {
    constructor() {
        this.network = new NetworkService()
    }
    create = (params) => {
        return this.network.post(this.network.endpoints.quizzes, params)
    }
    list = (params) => {
        return this.network.get(this.network.endpoints.quizzes, params)
    }
    show = (id) => {
        return this.network.get(`${this.network.endpoints.quizzes}/${id}`)
    }
    delete = (id) => {
        return this.network.delete(`${this.network.endpoints.quizzes}/${id}`)
    }
    update = (id, params) => {
        return this.network.put(`${this.network.endpoints.quizzes}/${id}`, params)
    }
    batchRespond = (params) => {
        return this.network.post(`${this.network.endpoints.quizAnswers}/batch-respond`, params)
    }
}