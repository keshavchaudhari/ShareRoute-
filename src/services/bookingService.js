import {
  collection,
  doc,
  setDoc,
  getDocs,
  updateDoc,
  query,
  where,
  runTransaction,
  Timestamp,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { normalizeText } from "../utils/helpers";

// CREATE BOOKING REQUEST
export const createBooking = async (bookingData) => {
  try {
    await runTransaction(db, async (transaction) => {
      const rideRef = doc(db, "rides", bookingData.rideId);
      const rideDoc = await transaction.get(rideRef);

      if (!rideDoc.exists()) {
        throw new Error("Ride not found");
      }

      const ride = rideDoc.data();

      // Check seat availability
      if (ride.availableSeats <= 0) {
        throw new Error("No seats available for this ride");
      }

      // Check if rider already booked this ride
      const alreadyBooked = ride.passengers?.some(
        (p) => p.userId === bookingData.riderId
      );

      if (alreadyBooked) {
        throw new Error("You have already booked this ride");
      }

      // Create passenger object
      const passenger = {
        userId: bookingData.riderId,
        riderName: bookingData.riderName,
        riderPhone: bookingData.riderPhone,
        from: bookingData.from,
        to: bookingData.to,
        status: "pending",
        bookedAt: Timestamp.now(),
      };

      // Update ride with new passenger
      const updatedPassengers = [...(ride.passengers || []), passenger];

      transaction.update(rideRef, {
        passengers: updatedPassengers,
        bookedSeats: ride.bookedSeats + 1,
        availableSeats: ride.availableSeats - 1,
        updatedAt: Timestamp.now(),
      });

      // Create booking record
      const bookingId = doc(collection(db, "bookings")).id;
      const bookingRef = doc(db, "bookings", bookingId);

      transaction.set(bookingRef, {
        bookingId,
        rideId: bookingData.rideId,
        riderId: bookingData.riderId,
        driverId: ride.driverId,
        from: bookingData.from,
        to: bookingData.to,
        status: "pending",
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });
  } catch (error) {
    throw new Error(`Failed to create booking: ${error.message}`);
  }
};

// GET RIDER'S BOOKINGS
export const getRiderBookings = async (riderId) => {
  try {
    const q = query(collection(db, "bookings"), where("riderId", "==", riderId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data());
  } catch (error) {
    throw new Error(`Failed to fetch bookings: ${error.message}`);
  }
};

// LISTEN TO RIDER'S BOOKINGS (Real-time)
export const listenToRiderBookings = (riderId, callback) => {
  const q = query(collection(db, "bookings"), where("riderId", "==", riderId));
  return onSnapshot(q, (snapshot) => {
    const bookings = snapshot.docs.map((doc) => doc.data());
    callback(bookings);
  });
};

// CANCEL BOOKING
export const cancelBookingByRider = async (rideId, riderId) => {
  try {
    await runTransaction(db, async (transaction) => {
      const rideRef = doc(db, "rides", rideId);
      const rideDoc = await transaction.get(rideRef);

      if (!rideDoc.exists()) {
        throw new Error("Ride not found");
      }

      const ride = rideDoc.data();
      const passengerIndex = ride.passengers?.findIndex((p) => p.userId === riderId);

      if (passengerIndex === -1) {
        throw new Error("Booking not found");
      }

      // Remove passenger
      const updatedPassengers = ride.passengers.filter((_, i) => i !== passengerIndex);

      transaction.update(rideRef, {
        passengers: updatedPassengers,
        bookedSeats: Math.max(0, ride.bookedSeats - 1),
        availableSeats: Math.min(ride.totalSeats, ride.availableSeats + 1),
        updatedAt: Timestamp.now(),
      });

      // Update booking status
      const q = query(
        collection(db, "bookings"),
        where("rideId", "==", rideId),
        where("riderId", "==", riderId)
      );
      const bookings = await getDocs(q);

      if (bookings.docs.length > 0) {
        transaction.update(bookings.docs[0].ref, {
          status: "cancelled",
          updatedAt: Timestamp.now(),
        });
      }
    });
  } catch (error) {
    throw new Error(`Failed to cancel booking: ${error.message}`);
  }
};
