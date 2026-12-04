import { getIdReservation } from "../utils/helpers/getIDReservation.js";
import initPaymentsPage from "../features/payment/components/payments.js";
import { hideLoading } from "../shared/components/loading.js";

window.addEventListener('DOMContentLoaded', async () => {
    await initPaymentsPage(getIdReservation());
    hideLoading();
});
