import { NetworkService } from "./NetworkService"

export class SettingsService {
    constructor() {
        this.network = new NetworkService()
    }
    show = (key) => {
        return this.network.get(`${this.network.endpoints.settings}/${key}`)
    }
}