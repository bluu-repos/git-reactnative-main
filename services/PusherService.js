import Pusher from "pusher-js/react-native";
import environment from "../environment";

export default class PusherService {
  constructor() {
    this.pusher = new Pusher(environment.pusherKey, environment.pusherConf);
  }

  subscribe(value) {
    setTimeout(() => {
      let state = this.pusher.connection.state;
      console.log("STATUS DO PUSHER:", state);
      if (state != "connected") {
        console.log("DEU RUIM NO PUSHER");
      }
    }, 15000);
    return this.pusher.subscribe(value);
  }
}
