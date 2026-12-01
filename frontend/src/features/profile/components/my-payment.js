import { convertDateToPersian } from "../../../utils/helpers/convert-time.js";

const getStatusInfo = (status) => {
    const map = {
        completed: { label: 'موفق',      modifier: 'payment-card__status--completed' },
        pending:   { label: 'در انتظار', modifier: 'payment-card__status--pending'   },
        failed:    { label: 'ناموفق',    modifier: 'payment-card__status--failed'    },
    };
    return map[status] ?? { label: status, modifier: '' };
};

const MyPayment = ({ transaction_id, amount, status, reservation_code, created_at }) => {
    const { label, modifier } = getStatusInfo(status);

    return (`
        <article class="payment-card hidden-elems-top">
            <div class="payment-card__header">
                <h2 class="payment-card__title">جزئیات پرداخت</h2>
                <span class="payment-card__status ${modifier}">${label}</span>
            </div>

            <div class="payment-card__meta">
                <div class="payment-card__meta-item">
                    <span class="payment-card__meta-label">شناسه تراکنش</span>
                    <span class="payment-card__meta-value">${transaction_id}</span>
                </div>
                <div class="payment-card__meta-item">
                    <span class="payment-card__meta-label">کد رزرو</span>
                    <span class="payment-card__meta-value">${reservation_code}</span>
                </div>
                <div class="payment-card__meta-item">
                    <span class="payment-card__meta-label">تاریخ</span>
                    <span class="payment-card__meta-value">${convertDateToPersian(created_at)}</span>
                </div>
            </div>

            <div class="payment-card__price">
                <span class="payment-card__price-label">مبلغ:</span>
                <span class="payment-card__price-value">${Number(amount).toLocaleString('fa-IR')} تومان</span>
            </div>
        </article>
    `);
};

export default MyPayment;
