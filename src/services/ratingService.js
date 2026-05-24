import { collection, doc, setDoc, getDocs, query, where, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

export const submitRating = async ({ rideId, riderId, driverId, rating, review }) => {
  const ratingId = doc(collection(db, "ratings")).id;
  await setDoc(doc(db, "ratings", ratingId), {
    ratingId, rideId, riderId, driverId,
    rating,
    review: review || "",
    createdAt: Timestamp.now(),
  });
  const q = query(collection(db, "ratings"), where("driverId", "==", driverId));
  const snap = await getDocs(q);
  const ratings = snap.docs.map(d => d.data().rating);
  const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
  await updateDoc(doc(db, "users", driverId), {
    averageRating: Math.round(avg * 10) / 10,
    totalRatings: ratings.length,
  });
};
