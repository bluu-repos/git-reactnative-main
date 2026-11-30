import { NetworkService } from "./NetworkService"

export class ArticlesService {
    constructor() {
        this.network = new NetworkService()
    }
    create = (params) => {
        return this.network.post(this.network.endpoints.articles, params)
    }
    list = (params) => {
        return this.network.get(this.network.endpoints.articles, params)
    }
    show = (id) => {
        return this.network.get(`${this.network.endpoints.articles}/${id}`)
    }
    delete = (id) => {
        return this.network.delete(`${this.network.endpoints.articles}/${id}`)
    }
    update = (id, params) => {
        return this.network.put(`${this.network.endpoints.articles}/${id}`, params)
    }
}