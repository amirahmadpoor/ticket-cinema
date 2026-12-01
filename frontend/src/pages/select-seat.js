import { initSelectSeat } from "../features/booking/controllers/booking-page.controller.js";
import { hideLoading } from "../shared/components/loading.js";

await initSelectSeat();
hideLoading();