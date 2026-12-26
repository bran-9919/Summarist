import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AiFillFileText } from "react-icons/ai";
import { RiPlantFill } from "react-icons/ri";
import { FaHandshake } from "react-icons/fa";
import { IoChevronDown, IoClose } from "react-icons/io5";
import pricingTopImg from "../assets/pricing-top.png";
import Footer from "../components/Footer";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { openAuthModal, upgradeSubscription } from "../redux/appSlice";
import type { SubscriptionPlan } from "../types/book";

const FAQ_ITEMS = [
  {
    question: "How does the free 7-day trial work?",
    answer:
      "Begin your complimentary 7-day trial with a Summarist annual membership. You are under no obligation to continue your subscription, and you will only be billed when the trial period expires. With Premium access, you can learn at your own pace and as frequently as you desire, and you may terminate your subscription prior to the conclusion of the 7-day free trial.",
  },
  {
    question:
      "Can I switch subscriptions from monthly to yearly, or yearly to monthly?",
    answer:
      "While an annual plan is active, it is not feasible to switch to a monthly plan. However, once the current month ends, transitioning from a monthly plan to an annual plan is an option.",
  },
  {
    question: "What's included in the Premium plan?",
    answer:
      "Premium membership provides you with the ultimate Summarist experience, including unrestricted entry to many best-selling books, high-quality audio, the ability to download titles for offline reading, and the option to send your reads to your Kindle.",
  },
  {
    question: "Can I cancel during my trial or subscription?",
    answer:
      "You will not be charged if you cancel your trial before its conclusion. While you will not have complete access to the entire Summarist library, you can still expand your knowledge with one curated book per day.",
  },
];

export default function ChoosePlanPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.app.user);

  const [selectedPlan, setSelectedPlan] = useState<"yearly" | "monthly">(
    "yearly"
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const handleStartPlan = () => {
    if (!user) {
      dispatch(openAuthModal("login"));
      return;
    }
    const stripeUrl =
      selectedPlan === "yearly"
        ? import.meta.env.VITE_STRIPE_YEARLY_URL
        : import.meta.env.VITE_STRIPE_MONTHLY_URL;
    if (stripeUrl) {
      window.location.href = stripeUrl;
      return;
    }
    setCheckoutOpen(true);
  };

  const handleConfirmCheckout = () => {
    const targetPlan: SubscriptionPlan =
      selectedPlan === "yearly" ? "premium-plus" : "premium";
    dispatch(upgradeSubscription(targetPlan));
    setCheckoutOpen(false);
    navigate("/settings");
  };

  return (
    <div className="plan">
      <div className="plan__header--wrapper">
        <div className="plan__header">
          <div className="plan__title">
            Get unlimited access to many amazing books to read
          </div>
          <div className="plan__sub--title">
            Turn ordinary moments into amazing learning opportunities
          </div>
          <figure className="plan__img--mask">
            <img src={pricingTopImg} alt="Pricing illustration" />
          </figure>
        </div>
      </div>

      <div className="row">
        <div className="container">
          <div className="plan__features--wrapper">
            <div className="plan__features">
              <figure className="plan__features--icon">
                <AiFillFileText size={60} />
              </figure>
              <div className="plan__features--text">
                <b>Key ideas in few min</b> with many books to read
              </div>
            </div>
            <div className="plan__features">
              <figure className="plan__features--icon">
                <RiPlantFill size={60} />
              </figure>
              <div className="plan__features--text">
                <b>3 million</b> people growing with Summarist everyday
              </div>
            </div>
            <div className="plan__features">
              <figure className="plan__features--icon">
                <FaHandshake size={60} />
              </figure>
              <div className="plan__features--text">
                <b>Precise recommendations</b> collections curated by experts
              </div>
            </div>
          </div>

          <div className="section__title">Choose the plan that fits you</div>

          <div
            className={`plan__card ${
              selectedPlan === "yearly" ? "plan__card--active" : ""
            }`.trim()}
            onClick={() => setSelectedPlan("yearly")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setSelectedPlan("yearly");
            }}
          >
            <div className="plan__card--circle">
              {selectedPlan === "yearly" && <div className="plan__card--dot" />}
            </div>
            <div className="plan__card--content">
              <div className="plan__card--title">Premium Plus Yearly</div>
              <div className="plan__card--price">$99.99/year</div>
              <div className="plan__card--text">7-day free trial included</div>
            </div>
          </div>

          <div className="plan__card--separator">
            <div className="plan__separator">or</div>
          </div>

          <div
            className={`plan__card ${
              selectedPlan === "monthly" ? "plan__card--active" : ""
            }`.trim()}
            onClick={() => setSelectedPlan("monthly")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setSelectedPlan("monthly");
            }}
          >
            <div className="plan__card--circle">
              {selectedPlan === "monthly" && (
                <div className="plan__card--dot" />
              )}
            </div>
            <div className="plan__card--content">
              <div className="plan__card--title">Premium Monthly</div>
              <div className="plan__card--price">$9.99/month</div>
              <div className="plan__card--text">No trial included</div>
            </div>
          </div>

          <div className="plan__card--cta">
            <span className="btn--wrapper">
              <button
                type="button"
                className="btn plan__cta--btn"
                onClick={handleStartPlan}
              >
                {selectedPlan === "yearly"
                  ? "Start your free 7-day trial"
                  : "Start your first month"}
              </button>
            </span>
            <div className="plan__disclaimer">
              {selectedPlan === "yearly"
                ? "Cancel your trial at any time before it ends, and you won't be charged."
                : "30-day money back guarantee, no questions asked."}
            </div>
          </div>

          <div className="faq__wrapper">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question} className="accordion__card">
                  <button
                    type="button"
                    className="accordion__header"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <div className="accordion__title">{item.question}</div>
                    <IoChevronDown
                      size={24}
                      className={`accordion__icon ${
                        isOpen ? "accordion__icon--rotate" : ""
                      }`.trim()}
                    />
                  </button>
                  <div
                    className={`collapse ${isOpen ? "show" : ""}`.trim()}
                  >
                    <div className="accordion__body">{item.answer}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Footer />

      {checkoutOpen && (
        <div
          className="auth__wrapper"
          role="dialog"
          aria-modal="true"
          aria-label="Subscription checkout"
          onClick={() => setCheckoutOpen(false)}
        >
          <div className="auth checkout__modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="auth__close--btn"
              aria-label="Close checkout"
              onClick={() => setCheckoutOpen(false)}
            >
              <IoClose size={28} />
            </button>
            <div className="auth__content">
              <div className="auth__title">Complete Your Subscription</div>
              <div className="checkout__summary">
                <div className="checkout__row">
                  <span>Account</span>
                  <b>{user?.email}</b>
                </div>
                <div className="checkout__row">
                  <span>Selected Plan</span>
                  <b>
                    {selectedPlan === "yearly"
                      ? "Premium Plus Yearly"
                      : "Premium Monthly"}
                  </b>
                </div>
                <div className="checkout__row">
                  <span>Price</span>
                  <b>
                    {selectedPlan === "yearly" ? "$99.99 / year" : "$9.99 / month"}
                  </b>
                </div>
                {selectedPlan === "yearly" && (
                  <div className="checkout__badge">
                    7-day free trial — $0.00 due today
                  </div>
                )}
              </div>
              <button
                type="button"
                className="btn"
                onClick={handleConfirmCheckout}
              >
                Confirm &amp; Activate{" "}
                {selectedPlan === "yearly" ? "Premium Plus" : "Premium"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
