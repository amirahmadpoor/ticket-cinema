import { getMyPaymentsController } from "../../payment/controllers/payments.controller.js";
import MyPayment from "./my-payment.js";

const showUserPayments = async () => {
  const dashboardContainer = document.querySelector(".main");

  try {
    const result = await getMyPaymentsController();
    const payments = result?.data?.payments ?? [];

    payments.length > 0
      ? (dashboardContainer.innerHTML = payments.map(MyPayment).join(""))
      : (dashboardContainer.innerHTML =
          '<span style="display:flex; justify-content:center; align-items:center; height:100%;">هیچ پرداختی انجام نشده است</span>');
  } catch (err) {
    console.error(err);
  }
};

export { showUserPayments };
