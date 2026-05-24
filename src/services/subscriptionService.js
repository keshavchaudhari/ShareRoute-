import { updateDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

const PLANS = {
  "1day": { days: 1, price: 99 },
  "7days": { days: 7, price: 499 },
  "30days": { days: 30, price: 1499 },
};

// ACTIVATE SUBSCRIPTION
export const activateSubscription = async (userId, planKey) => {
  try {
    if (!PLANS[planKey]) {
      throw new Error("Invalid plan");
    }

    const plan = PLANS[planKey];
    const startDate = new Date();
    const expiryDate = new Date(startDate.getTime() + plan.days * 24 * 60 * 60 * 1000);

    await updateDoc(doc(db, "users", userId), {
      subscription: {
        isActive: true,
        plan: planKey,
        startDate: Timestamp.fromDate(startDate),
        expiryDate: Timestamp.fromDate(expiryDate),
      },
    });

    return { plan, expiryDate };
  } catch (error) {
    throw new Error(`Failed to activate subscription: ${error.message}`);
  }
};

// CHECK & UPDATE SUBSCRIPTION STATUS
export const checkSubscriptionStatus = async (userId, userProfile) => {
  try {
    if (!userProfile.subscription?.isActive) {
      return false;
    }

    const expiryDate = userProfile.subscription.expiryDate?.toDate?.() || new Date(userProfile.subscription.expiryDate);
    const now = new Date();

    if (now > expiryDate) {
      // Subscription expired
      await updateDoc(doc(db, "users", userId), {
        "subscription.isActive": false,
      });
      return false;
    }

    return true;
  } catch (error) {
    throw new Error(`Failed to check subscription: ${error.message}`);
  }
};

export const SUBSCRIPTION_PLANS = [
  {
    key: "1day",
    name: "1 Day Pass",
    duration: "1 Day",
    price: 99,
    features: ["Create up to 5 rides", "24-hour validity", "Basic support"],
  },
  {
    key: "7days",
    name: "Weekly Pass",
    duration: "7 Days",
    price: 499,
    features: ["Create up to 20 rides", "7-day validity", "Priority support", "Badge on profile"],
    popular: true,
  },
  {
    key: "30days",
    name: "Monthly Pass",
    duration: "30 Days",
    price: 1499,
    features: [
      "Unlimited rides",
      "30-day validity",
      "24/7 support",
      "Premium badge",
      "Analytics dashboard",
    ],
  },
];
