import { NetworkService } from "./NetworkService"

export class ChatService {
    constructor() {
        this.network = new NetworkService()
    }
    create = (params) => {
        return this.network.post(this.network.endpoints.chats, params)
    }
    list = (params) => {
        return this.network.get(this.network.endpoints.chats, params)
    }
    show = (id) => {
        return this.network.get(`${this.network.endpoints.chats}/${id}`)
    }
    delete = (id) => {
        return this.network.delete(`${this.network.endpoints.chats}/${id}`)
    }
    update = (id, params) => {
        return this.network.put(`${this.network.endpoints.chats}/${id}`, params)
    }
    listMessages = (params) => {
        return this.network.get(`${this.network.endpoints.chatMessages}`, params)
    }
    createMessage = (params) => {
        return this.network.post(`${this.network.endpoints.chatMessages}`, params, 'MULTIPART')
    }
}