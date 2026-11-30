import { NetworkService } from "./NetworkService";

export class PlansService {
  constructor() {
    this.network = new NetworkService();
  }
  create = (params) => {
    return this.network.post(this.network.endpoints.plans, params);
  };
  list = (params) => {
    return this.network.get(this.network.endpoints.plans, params);
  };
  show = (id) => {
    return this.network.get(`${this.network.endpoints.plans}/${id}`);
  };
  delete = (id) => {
    return this.network.delete(`${this.network.endpoints.plans}/${id}`);
  };
  update = (id, params) => {
    return this.network.put(`${this.network.endpoints.plans}/${id}`, params);
  };
  subscription = (params) => {
    return this.network.post(this.network.endpoints.subscription, params);
  };
  preparePlan = (data) => {
    let plan = data;

    plan.monthly_price = plan.monthly_price.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    plan.annualy_price = plan.annualy_price.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    plan.benefits = plan.benefits.split(";").map((elem) => ({
      label: elem.split(":")[0].replace("\r\n", ""),
      text: elem.split(":")[1].replace("\r\n", ""),
    }));

    return plan;
  };
}
