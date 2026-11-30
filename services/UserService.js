import Constants from "expo-constants";
import * as Device from "expo-device";
import { Platform } from "react-native";
import * as RootNavigation from "../routes/RootNavigation";
import { NetworkService } from "./NetworkService";
import SessionService from "./SessionService";
import environment from "../environment";
import { store } from "../stores/store";
import moment from "moment";

export default class UserService {
  constructor() {
    this.network = new NetworkService();
    this.sessionService = new SessionService();
  }
  login = (params) => {
    return this.network.post(this.network.endpoints.login, params);
  };
  logout = () => {
    return this.network.post(this.network.endpoints.logout);
  };
  create = async (params) => {
    return this.network.post(this.network.endpoints.users, {
      ...params,
      ...this.getDeviceInfo(),
    });
  };
  list = (params) => {
    return this.network.get(this.network.endpoints.users, params);
  };
  show = (id) => {
    return this.network.get(`${this.network.endpoints.users}/${id}`);
  };
  delete = (id) => {
    return this.network.delete(`${this.network.endpoints.users}/${id}`);
  };
  update = (id, params) => {
    return this.network.put(`${this.network.endpoints.users}/${id}`, {
      ...params,
      ...this.getDeviceInfo(),
    });
  };
  syncUserWithApi = async (id = this.sessionService.getSession()?.id) => {
    let res = await this.show(id);
    if (res.status) {
      let params = {
        ...this.sessionService.getSession(),
        ...this.prepareUserData(res.data),
      };
      this.sessionService.saveSession(params);
    }
  };
  prepareUserData(data) {
    // PET
    data.pet = data.pets.length ? data.pets[0]?.pet : null;

    // SUBS
    data.hasStripeSubs = data.stripe_subscription;

    const hasActiveStripeSubs =
      data.hasStripeSubs &&
      (data.stripe_subscription.status === "active" ||
        data.stripe_subscription.status === "trialing");

    data.subsType = data?.stripe_subscription?.plan?.type;
    data.subsTypeLabel =
      data.subsType == "full" ? "Plano Full" : "Plano Básico";

    data.hasIAPSubs = data.plan && data.plan_id && data.subscription;

    const hasActiveIPASubs = data.hasIAPSubs && data.plans_status == "paid";

    data.hasSubs = data.hasIAPSubs || data.hasStripeSubs;

    data.hasSubsByAdmin =
      data.plan &&
      data.plan_id &&
      data.plan_status == "paid" &&
      !data.subscription;

    if (data.hasSubsByAdmin) {
      data.subsType = "full";
    }

    data.isPremiumAccount =
      hasActiveIPASubs || hasActiveStripeSubs || data.hasSubsByAdmin;

    return data;
  }
  prepareMySubsInfo = () => {
    const user = this.sessionService.getSession();
    let items = [
      {
        key: "Status",
        value: "Gratuito",
      },
    ];

    if (user?.hasSubsByAdmin) {
      items[0].value = "Assinante";
    }

    if (user?.hasSubs) {
      if (user?.hasStripeSubs) {
        const stripe = user?.stripe_subscription;
        const status = stripe?.status;
        const trialEndsAt = stripe?.trial_end
          ? moment(stripe?.trial_end).format("DD[ de ]MMMM")
          : null;
        const endsAt = stripe?.cancel_at
          ? moment(stripe?.cancel_at).format("DD[ de ]MMMM")
          : null;
        const daysLeft = stripe?.trial_end
          ? Math.round(moment(stripe?.trial_end).diff(moment(), "days", true))
          : null;

        if (endsAt) {
          this.$set(this, "isCancelable", false);
          items[0].endsAt = true;
          items[0].label = `Sua assinatura será encerrada em breve`;
          items[0].sublabel = `Você tem até o dia ${endsAt} para usufruir das funcionalidades como assinante.`;
        } else if (status == "trialing") {
          items[0].trial = true;
          items[0].label = `Você tem ${daysLeft} dias grátis para cancelar`;
          items[0].sublabel = `Você tem até o dia ${trialEndsAt} para cancelar gratuitamente seu plano.`;
        }

        items[0].value = this.getStripeStatus(status);

        items = [
          ...items,
          {
            key: "Data",
            value: moment(stripe?.created_at).format("DD[ de ]MMMM[ de ]YYYY"),
          },
          {
            key: "Valor",
            value: (stripe?.unit_amount / 100).toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            }),
          },
        ];
      } else if (user?.hasIAPSubs) {
        items = [
          {
            key: "Status",
            value:
              user?.plan_status == "paid" ? "Assinante" : "Pagamento Pendente",
          },
          {
            key: "Data",
            value: moment(user?.subscription?.updated_at).format(
              `DD [de] MMMM [de] YYYY`
            ),
          },
          {
            key: "Valor",
            value: user?.plan?.price.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            }),
          },
        ];
      }

      items.push(
        {
          key: "Período",
          value: "Mensal",
        },
        {
          key: "Termos",
          value: "Acessar termos",
          action: true,
        }
      );
    }

    return items;
  };
  getStripeStatus = (key) => {
    switch (key) {
      case "active":
      case "trialing":
      case "canceled_trialing":
      case "canceled_active":
        return "Assinante";
      case "incomplete":
        return "Incompleto";
      case "incomplete_expired":
        return "Expirado";
      case "past_due":
        return "Vencido";
      case "unpaid":
        return "Não pago";
      case "paused":
        return "Pausado";
      default:
        break;
    }
  };
  sendRecoveryPasswordEmail = (params) => {
    return this.network.post(this.network.endpoints.forgotPassword, params);
  };
  getDeviceInfo() {
    try {
      var manufacturer = Device.manufacturer;
      if (manufacturer) {
        manufacturer = manufacturer.toUpperCase();
      }
      var info = {
        os: Platform.OS,
      };
      if (Platform.OS == "ios") {
        info = {
          ...info,
          model: `${manufacturer} ${Device.modelName}`,
          osVersion: Device.osVersion,
        };
      } else {
        info = {
          ...info,
          model: `${manufacturer} ${Device.modelName}`,
          osVersion: Constants.systemVersion,
        };
      }
      return info;
    } catch (e) {
      return {};
    }
  }
  userNeedsLogin = () => {
    if (!this.sessionService.getSession()) {
      RootNavigation.navigate("ModalStack", { screen: "LoginOrRegister" });
      return true;
    }
    return false;
  };
  userNeedsSubscription = () => {
    if (this.userNeedsLogin()) {
      return true;
    }
    if (!this.sessionService.getSession()?.isPremiumAccount) {
      RootNavigation.navigate("ModalStack", { screen: "PlanSubscription" });
      return true;
    }
    return false;
  };
  // userNeedsSubscription = (navigation) => {
  //     const session = this.sessionService.getSession()
  //     if (!session) {
  //         navigation.navigate('LoginModal')
  //         return true
  //     }
  //     if (!session?.isPremiumAccount) {
  //         navigation.navigate('PlanSubscription')
  //         return true
  //     }
  //     return false
  // }
  verifyEmail = (params) => {
    return this.network.post(this.network.endpoints.verifyEmail, params);
  };
  homeInfo = () => {
    return this.network.get(this.network.endpoints.homeInfo);
  };
  availableDays = async (params) => {
    let res = await this.network.get(
      `${this.network.endpoints.specialists}/available-days`,
      params
    );
    var weeks = [];
    res.data.map((r) => {
      switch (r.weekday) {
        case "monday":
          weeks.push(1);
          break;
        case "tuesday":
          weeks.push(2);
          break;
        case "wednesday":
          weeks.push(3);
          break;
        case "thursday":
          weeks.push(4);
          break;
        case "friday":
          weeks.push(5);
          break;
        case "saturday":
          weeks.push(6);
          break;
        case "sunday":
          weeks.push(0);
          break;
      }
    });
    return weeks;
  };
  availableTimes = (params) => {
    return this.network.get(
      `${this.network.endpoints.specialists}/available-times`,
      params
    );
  };
  subscriptionVerify = (params) => {
    return this.network.post(this.network.endpoints.subscriptionVerify, params);
  };
  reportCrash = (error, exception) => {
    const errorObject = {
      error: {
        type: exception,
        message: error,
      },
      route: RootNavigation?.navigationRef?.current?.getCurrentRoute(),
      userInfo: {
        device: this.getDeviceInfo(),
        user_id: this.sessionService.getSession()?.id || null,
      },
      appVersion: environment.appVersion,
    };
    let params = {
      os: Platform.OS,
      type: "bluu",
      user_id: this.sessionService.getSession()?.id,
      message: JSON.stringify(errorObject),
    };
    return this.network.post(this.network.endpoints.appCrashes, params);
  };
}
