import { DeviceEventEmitter } from "react-native";
import environment from "../environment";
import axios from "axios";
import qs from "qs";
import SessionService from "./SessionService";
import * as Network from "expo-network";
import Toast from "react-native-toast-message";
import * as RootNavigation from "../routes/RootNavigation";

const EncodeType = {
  MULTIPART: "MULTIPART",
  URLENCODED: "URLENCODED",
  JSON: "JSON",
};

class NetworkService {
  endpoints = {
    homeInfo: "home/info",
    articles: "articles",
    tasks: "tasks",
    tasksGuest: "tasks/guest",
    missionFiles: "mission-files",
    missions: "missions",
    freeMissions: "missions/free",
    quizzes: "quizzes",
    quizAnswers: "quiz-answers",
    quizQuestions: "quiz-questions",
    healthTests: "health-tests",
    pets: "pets",
    settings: "settings",
    plans: "plans",
    users: "users",
    subscription: "subscriptions",
    verifyEmail: "users/email-available",
    login: "login",
    forgotPassword: "password/email",
    notificationSettings: "notification-settings",
    chats: "chats",
    chatMessages: "chat-messages",
    appointments: "appointments",
    notifications: "notifications",
    specialists: "specialists",
    logout: "logout",
    subscriptionVerify: "subscription-verify",
    appCrashes: "app-crashes",
    vaccines: "vaccine-applications",
    events: "events",
    eventParticipation: "event-participation",
  };
  constructor() {
    this.baseUrl = environment.baseUrl;
    this.axionsInstance = axios.create();

    //INTERCEPTOR DA NOSSA REQUEST
    this.axionsInstance.interceptors.request.use(function (request) {
      const HEADERS = {
        Accept: request.headers["Accept"],
        "Content-Type": request.headers["Content-Type"],
        Authorization: request.headers["Authorization"],
      };
      const PARAMS = request.data;
      console.log("METODO:", request.method);
      console.log("ENDPOINT:", request.url);
      console.log("HEADERS:", JSON.stringify(HEADERS, null, 2));
      console.log("PARAMETROS:", JSON.stringify(PARAMS, null, 2));
      return request;
    });
    //INTERCEPTOR DA RESPONSE DO SERVIDOR
    this.axionsInstance.interceptors.response.use(
      function (response) {
        return response;
      },
      function (error) {
        const status = error.response?.status;
        switch (status) {
          case 0:
            Network.getNetworkStateAsync().then((state) => {
              if (state.isConnected && state.isInternetReachable) {
                DeviceEventEmitter.emit("alertMessage", {
                  title: "Erro",
                  message: "Ocorreu um erro de conexão com o servidor",
                });
              } else {
                Toast.show({ visibilityTime: 2500, type: "connection" });
              }
            });
            return Promise.reject(error);
          case 401:
            const sessionService = new SessionService();
            sessionService.clearSession();
            RootNavigation.navigate("WelcomeStack");
            DeviceEventEmitter.emit("alertMessage", {
              title: "Erro",
              message: "Sessão expirada",
            });
            return Promise.reject(error);
          case status >= 500:
            DeviceEventEmitter.emit("alertMessage", {
              title: "Erro",
              message: "Ocorreu um erro no servidor",
            });
            return Promise.reject(error);

          default:
            return Promise.resolve(error.response);
        }
      }
    );
  }

  /*********** PRIVATE FUNCTIONS ***********/

  prepareResponse(res, showErrorMessage) {
    const response = res.data;
    // console.log('RESPOSTA:', JSON.stringify(response, null, 4))
    if (!response.status) {
      if (showErrorMessage) {
        var message = "";
        if (response.message) {
          message = response.message;
        }
        if (response.errors) {
          var message = response.errors[Object.keys(response.errors)[0]][0];
        }
        DeviceEventEmitter.emit("alertMessage", {
          title: "Erro",
          message: !message ? "Ocorreu um erro no servidor" : message,
        });
      }
      throw response;
    } else {
      return response;
    }
  }

  makeItMultipartParams(params) {
    var p = new FormData();
    Object.keys(params).forEach(function (key, index) {
      if (Array.isArray(params[key])) {
        params[key].map((r) => {
          p.append(`${key}[]`, r);
        });
      } else {
        p.append(key, params[key]);
      }
    });
    return p;
  }

  configRequest(p = {}, encodeType = EncodeType.JSON) {
    var params = p;
    var headers = {
      Accept: "application/json",
      "Content-Type": "application/json",
    };
    if (encodeType == EncodeType.MULTIPART) {
      // delete (headers['Content-Type'])
      headers["Content-Type"] = `multipart/form-data`;
      params = this.makeItMultipartParams(p);
    }
    if (encodeType == EncodeType.URLENCODED) {
      headers["Content-Type"] = `application/x-www-form-urlencoded`;
      params = qs.stringify(p);
    }
    const token = new SessionService().getAuthToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return { params, headers };
  }

  /*********** FIM PRIVATE FUNCTIONS ***********/

  /**
   * POST
   * @param {string} endpoint o endpoint que vai chamar
   * @param {Object?} params obj com os parametros
   * @param {EncodeType?} encodeType se é normal, multipart ou form-url-encoded. default: EncodeType.JSON
   * @param {boolean?} showErrorMessage  service gerencia e mostra a msg de erro automaticamente. Se nao quiser que mostre e retorne pro controller, mandar como false
   * @returns Promise
   */

  async post(
    endpoint,
    params = {},
    encodeType = EncodeType.JSON,
    showErrorMessage = true
  ) {
    const config = this.configRequest(params, encodeType);
    const response = await this.axionsInstance.post(
      `${this.baseUrl}${endpoint}`,
      config.params,
      { headers: config.headers }
    );
    return this.prepareResponse(response, showErrorMessage);
  }

  /**
   * PUT
   * @param {string} endpoint o endpoint que vai chamar
   * @param {Object} params obj com os parametros pra passar junto com a url
   * @param {EncodeType?} encodeType se é normal, multipart ou form-url-encoded. default: EncodeType.JSON
   * @param {boolean?} showErrorMessage  service gerencia e mostra a msg de erro automaticamente. Se nao quiser que mostre e retorne pro controller, mandar como false
   * @returns Promise
   */

  async put(
    endpoint,
    params,
    encodeType = EncodeType.JSON,
    showErrorMessage = true
  ) {
    const config = this.configRequest(params, encodeType);
    const response = await this.axionsInstance.put(
      `${this.baseUrl}${endpoint}`,
      config.params,
      { headers: config.headers }
    );
    return this.prepareResponse(response, showErrorMessage);
  }

  /**
   * GET
   * @param {string} endpoint o endpoint que vai chamar
   * @param {Object?} params obj com os parametros pra passar junto com a url
   * @param {boolean?} showErrorMessage  service gerencia e mostra a msg de erro automaticamente. Se nao quiser que mostre e retorne pro controller, mandar como false
   * @returns Promise
   */

  async get(endpoint, params = {}, showErrorMessage = true) {
    const config = this.configRequest(params);
    const response = await this.axionsInstance.get(
      `${this.baseUrl}${endpoint}?${qs.stringify(params)}`,
      { headers: config.headers }
    );
    return this.prepareResponse(response, showErrorMessage);
  }

  /**
   * DELETE
   * @param {string} endpoint o endpoint que vai chamar
   * @param {boolean?} showErrorMessage  service gerencia e mostra a msg de erro automaticamente. Se nao quiser que mostre e retorne pro controller, mandar como false
   * @returns Promise
   */

  async delete(endpoint, showErrorMessage = true) {
    const config = this.configRequest();
    const response = await this.axionsInstance.delete(
      `${this.baseUrl}${endpoint}`,
      { headers: config.headers }
    );
    return this.prepareResponse(response, showErrorMessage);
  }

  /*********** EXTERNAL CALLS ***********/
  /**
   * GET EXTERNAL
   * @param {string} endpoint o endpoint com a base url que vai chamar
   * @param {Object?} params obj com os parametros pra passar junto com a url
   * @param {Object?} headers obj com os parametros do header
   * @returns Promise
   */

  async getExternal(endpoint, params = {}, headers = {}) {
    const res = await axios.get(`${endpoint}?${qs.stringify(params)}`, {
      headers,
    });
    return res.data;
  }

  /**
   * POST EXTERNAL
   * @param {string} endpoint o endpoint que vai chamar
   * @param {Object?} params obj com os parametros
   * @param {Object?} header obj com os parametros do header
   * @param {EncodeType?} encodeType se é normal, multipart ou form-url-encoded. default: EncodeType.JSON
   * @returns Promise
   */

  async postExternal(
    endpoint,
    params = {},
    headers = {},
    encodeType = EncodeType.JSON
  ) {
    const res = await axios.post(`${endpoint}`, params, { headers: headers });
    return res.data;
  }
  /*********** FIM EXTERNAL CALLS ***********/
}

export { NetworkService, EncodeType };
