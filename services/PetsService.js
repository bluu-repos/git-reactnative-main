import { NetworkService } from "./NetworkService";

export class PetsService {
  constructor() {
    this.network = new NetworkService();
  }

  static PET_TYPE_LABELS = {
    "cat.male": "Gato",
    "cat.female": "Gata",
    "dog.male": "Cachorro",
    "dog.female": "Cachorra",
  };

  create = (params) => {
    return this.network.post(this.network.endpoints.pets, params, "MULTIPART");
  };
  list = (params) => {
    return this.network.get(this.network.endpoints.pets, params);
  };
  show = (id) => {
    return this.network.get(`${this.network.endpoints.pets}/${id}`);
  };
  delete = (id) => {
    return this.network.delete(`${this.network.endpoints.pets}/${id}`);
  };
  update = (id, params) => {
    return this.network.post(
      `${this.network.endpoints.pets}/${id}/update`,
      params,
      "MULTIPART"
    );
  };
  listHealthTests = (params) => {
    return this.network.get(this.network.endpoints.healthTests, params);
  };
  saveHealthTest = (params) => {
    return this.network.post(
      `${this.network.endpoints.healthTests}`,
      params,
      "MULTIPART"
    );
  };
}
