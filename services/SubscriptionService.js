// import * as InAppPurchases from "expo-in-app-purchases";
import { Platform } from "react-native";
import {
  getSubscriptions,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestSubscription,
} from "react-native-iap";
import environment from "../environment";
import { NetworkService } from "./NetworkService";

export default class SubscriptionService {
  constructor() {
    this.network = new NetworkService();
    this.purchaseUpdateSubscription = null;
    this.purchaseErrorSubscription = null;
  }

  static SUBSCRIPTION_TYPE = {
    IAPP: "INAPPPURCHASE",
    STRIPE: "STRIPE",
  };

  prepareSubscriptionForIAP = (data) => {
    return {
      price: data.price.toCurrencyString(),
      interval: "Mensal",
      status: "active",
      created_at: data.created_at.toFormattedDate(),
      active: true,
      originalObject: data,
      subscriptionType: SubscriptionService.SUBSCRIPTION_TYPE.IAPP,
    };
  };

  configureIAP = () => {
    // if (Platform.OS == "android") return;
    initConnection().then(() => {
      this.purchaseUpdateSubscription = purchaseUpdatedListener(
        async (purchase) => {
          try {
            // console.log('purchaseUpdatedListener', purchase);
            const receipt = purchase.transactionReceipt;
            if (receipt) {
              // await finishTransaction({ purchase, isConsumable: false })
              // await this.createIAPServerSubscription({
              //     "orderId": purchase.originalTransactionIdentifierIOS,
              //     "transactionId": purchase.transactionId
              // })
            }
          } catch (e) {
            console.log("Erro no inapp", e);
          } finally {
            // DeviceEventEmitter.emit('IAP_SUBSCRIPTION_SUCCESS')
          }
        }
      );

      this.purchaseErrorSubscription = purchaseErrorListener((error) => {
        console.warn("purchaseErrorListener", error);
      });
    });
  };

  clearIAPConfig = () => {
    // if (Platform.OS == "android") return;
    if (this.purchaseUpdateSubscription) {
      this.purchaseUpdateSubscription.remove();
      this.purchaseUpdateSubscription = null;
    }
    if (this.purchaseErrorSubscription) {
      this.purchaseErrorSubscription.remove();
      this.purchaseErrorSubscription = null;
    }
  };

  subscribeIAP = (
    sku = environment.IAP_SUBSCRIPTION_SKUS[Platform.OS],
    offerToken = null
  ) => {
    return requestSubscription({
      sku,
      ...(offerToken && { subscriptionOffers: [{ sku, offerToken }] }),
    });
  };

  listSubscriptions = () => {
    return getSubscriptions({
      skus: [environment.IAP_SUBSCRIPTION_SKUS[Platform.OS]],
    });
  };

  //   createIAPServerSubscription = (params) => {
  //     return this.network.post(
  //       `${this.network.endpoints.iaspSubscription}`,
  //       params
  //     );
  //   };

  // connect() {
  //   InAppPurchases.connectAsync()
  //     .then(() => console.log("APP STORE CONECTED"))
  //     .catch((e) => console.log("APP STORE CONNECT ERROR", e));
  // }

  // disconnect() {
  //   InAppPurchases.disconnectAsync()
  //     .then(() => console.log("APP STORE DISCONECTED"))
  //     .catch((e) => console.log("APP STORE DISCONNECT ERROR", e));
  // }

  // async setupPurchase(success, error) {
  //   InAppPurchases.setPurchaseListener((r) => {
  //     console.log("ENTREI NO SET PURCHASE LISTENER");
  //     this.onPurchase(r, success, error);
  //   });
  // }

  // onPurchase({ responseCode, results, errorCode }, success, error) {
  //   if (responseCode === InAppPurchases.IAPResponseCode.OK) {
  //     console.log(
  //       "RESULTS:",
  //       results.map((elem) =>
  //         JSON.stringify({ ...elem, transactionReceipt: "" })
  //       )
  //     );
  //     results.forEach(async (purchase) => {
  //       if (!purchase.acknowledged) {
  //         console.log(
  //           `Successfully purchased ${JSON.stringify({
  //             ...purchase,
  //             transactionReceipt: "",
  //           })}`
  //         );
  //         success(purchase);
  //         InAppPurchases.finishTransactionAsync(purchase, false);
  //       } else {
  //         error({ code: null });
  //       }
  //     });
  //   } else if (responseCode === InAppPurchases.IAPResponseCode.USER_CANCELED) {
  //     error({ code: "canceled" });
  //     console.log("User canceled the transaction");
  //   } else if (responseCode === InAppPurchases.IAPResponseCode.DEFERRED) {
  //     error({ code: responseCode });
  //     console.log(
  //       "User does not have permissions to buy but requested parental approval (iOS only)"
  //     );
  //   } else {
  //     error({ code: errorCode });
  //     console.warn(
  //       `Something went wrong with the purchase. Received errorCode ${errorCode}`
  //     );
  //   }
  // }
}
