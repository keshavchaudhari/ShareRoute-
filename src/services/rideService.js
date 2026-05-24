import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  runTransaction,
  onSnapshot,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { normalizeText } from "../utils/helpers";

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 +
    Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) *
    Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function coordsMatch(lat1, lng1, lat2, lng2, thresholdKm = 10) {
  if (!lat1 || !lng1 || !lat2 || !lng2) return false;
  return haversineKm(lat1, lng1, lat2, lng2) <= thresholdKm;
}

// CREATE RIDE
export const createRide = async (rideData, userId) => {
  try {
    const rideId = doc(collection(db, "rides")).id;
    
    await setDoc(doc(db, "rides", rideId), {
      rideId,
      driverId: userId,
      driverName: rideData.driverName,
      driverPhone: rideData.driverPhone,
      from: normalizeText(rideData.from),
      to: normalizeText(rideData.to),
      stops: rideData.stops || [],
      totalSeats: rideData.totalSeats,
      bookedSeats: 0,
      availableSeats: rideData.totalSeats,
      date: rideData.date,
      time: rideData.time,
      pricePerSeat: rideData.pricePerSeat,
      status: "active", // active, completed, cancelled
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      passengers: [],
    });

    return rideId;
  } catch (error) {
    throw new Error(`Failed to create ride: ${error.message}`);
  }
};

// GET ALL RIDES (cursor-based pagination)
// Requires Firestore composite index: rides — status (Ascending) + createdAt (Descending)
export const getAllRides = async (pageSize = 10, cursorSnapshot = null) => {
  try {
    const constraints = [
      where("status", "==", "active"),
      orderBy("createdAt", "desc"),
      limit(pageSize),
    ];
    const q = cursorSnapshot
      ? query(collection(db, "rides"), ...constraints, startAfter(cursorSnapshot))
      : query(collection(db, "rides"), ...constraints);

    const snapshot = await getDocs(q);
    const rides = snapshot.docs.map((d) => d.data());
    const lastSnapshot =
      snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

    return { rides, lastSnapshot };
  } catch (error) {
    throw new Error(`Failed to fetch rides: ${error.message}`);
  }
};

// GET DRIVER'S RIDES
export const getDriverRides = async (driverId) => {
  try {
    const q = query(collection(db, "rides"), where("driverId", "==", driverId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data());
  } catch (error) {
    throw new Error(`Failed to fetch driver rides: ${error.message}`);
  }
};

// LISTEN TO DRIVER RIDES (Real-time)
export const listenToDriverRides = (driverId, callback) => {
  const q = query(collection(db, "rides"), where("driverId", "==", driverId));
  return onSnapshot(q, (snapshot) => {
    const rides = snapshot.docs.map((doc) => doc.data());
    callback(rides);
  });
};

// GET SINGLE RIDE
export const getRideById = async (rideId) => {
  try {
    const docSnap = await getDoc(doc(db, "rides", rideId));
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      throw new Error("Ride not found");
    }
  } catch (error) {
    throw new Error(`Failed to fetch ride: ${error.message}`);
  }
};

// LISTEN TO SINGLE RIDE (Real-time)
export const listenToRide = (rideId, callback) => {
  return onSnapshot(doc(db, "rides", rideId), (doc) => {
    if (doc.exists()) {
      callback(doc.data());
    }
  });
};

// SEARCH RIDES
export const searchRides = async (fromLocation, toLocation, date, fromCoords = null, toCoords = null) => {
  try {
    const fromNorm = normalizeText(fromLocation);
    const toNorm = normalizeText(toLocation);

    const q = query(collection(db, "rides"), where("status", "==", "active"));
    const snapshot = await getDocs(q);
    let allRides = snapshot.docs.map((doc) => doc.data());

    allRides = allRides.filter(r => r.date === date && r.availableSeats > 0);

    const results = [];

    for (const ride of allRides) {
      const routePoints = [
        {
          name: ride.fromNormalizedName || ride.from,
          lat: ride.fromLat,
          lng: ride.fromLng,
          displayName: ride.fromDisplayName || ride.from,
        },
        ...(ride.stops || []).map(s => ({
          name: s.normalizedName || normalizeText(s.displayName),
          lat: s.lat,
          lng: s.lng,
          displayName: s.displayName,
        })),
        {
          name: ride.toNormalizedName || ride.to,
          lat: ride.toLat,
          lng: ride.toLng,
          displayName: ride.toDisplayName || ride.to,
        },
      ];

      let fromIndex = -1;
      let toIndex = -1;
      let nearbyPickupKm = null;
      let nearbyPickupPoint = null;

      for (let i = 0; i < routePoints.length - 1; i++) {
        const pt = routePoints[i];
        const exactMatch = pt.name === fromNorm ||
                           pt.name.includes(fromNorm) ||
                           fromNorm.includes(pt.name);
        const nearbyMatch = fromCoords && coordsMatch(
          fromCoords.lat, fromCoords.lng, pt.lat, pt.lng, 10
        );
        if (exactMatch || nearbyMatch) {
          fromIndex = i;
          if (nearbyMatch && !exactMatch) {
            nearbyPickupKm = Math.round(
              haversineKm(fromCoords.lat, fromCoords.lng, pt.lat, pt.lng) * 10
            ) / 10;
            nearbyPickupPoint = pt;
          }
          break;
        }
      }

      if (fromIndex !== -1) {
        for (let i = fromIndex + 1; i < routePoints.length; i++) {
          const pt = routePoints[i];
          const exactMatch = pt.name === toNorm ||
                             pt.name.includes(toNorm) ||
                             toNorm.includes(pt.name);
          const nearbyMatch = toCoords && coordsMatch(
            toCoords.lat, toCoords.lng, pt.lat, pt.lng, 10
          );
          if (exactMatch || nearbyMatch) {
            toIndex = i;
            break;
          }
        }
      }

      if (fromIndex !== -1 && toIndex !== -1) {
        const matchType = nearbyPickupKm
          ? "nearby"
          : fromIndex === 0 && toIndex === routePoints.length - 1
          ? "exact"
          : "stop";

        results.push({
          ...ride,
          matchType,
          nearbyPickupKm,
          nearbyPickupPoint,
          suggestedPickup: nearbyPickupPoint
            ? nearbyPickupPoint.displayName
            : routePoints[fromIndex].displayName,
        });
      }
    }

    return results.sort((a, b) => {
      const order = { exact: 0, stop: 1, nearby: 2 };
      return (order[a.matchType] - order[b.matchType]) ||
             (b.createdAt?.toMillis() - a.createdAt?.toMillis());
    });
  } catch (error) {
    throw new Error(`Failed to search rides: ${error.message}`);
  }
};

// ACCEPT BOOKING (with transaction)
export const acceptBooking = async (rideId, passengerId) => {
  try {
    await runTransaction(db, async (transaction) => {
      const rideRef = doc(db, "rides", rideId);
      const rideDoc = await transaction.get(rideRef);

      if (!rideDoc.exists()) {
        throw new Error("Ride not found");
      }

      const ride = rideDoc.data();
      const passengers = ride.passengers || [];
      const passengerIndex = passengers.findIndex((p) => p.userId === passengerId);

      if (passengerIndex === -1) {
        throw new Error("Passenger not found");
      }

      // Update passenger status
      passengers[passengerIndex].status = "accepted";

      transaction.update(rideRef, {
        passengers,
        updatedAt: Timestamp.now(),
      });

      const bookingsQuery = query(
        collection(db, "bookings"),
        where("rideId", "==", rideId),
        where("riderId", "==", passengerId)
      );
      const bookingSnap = await getDocs(bookingsQuery);
      if (!bookingSnap.empty) {
        transaction.update(bookingSnap.docs[0].ref, {
          status: "accepted",
          updatedAt: Timestamp.now(),
        });
      }
    });
  } catch (error) {
    throw new Error(`Failed to accept booking: ${error.message}`);
  }
};

// CANCEL BOOKING
export const cancelBooking = async (rideId, passengerId) => {
  try {
    await runTransaction(db, async (transaction) => {
      const rideRef = doc(db, "rides", rideId);
      const rideDoc = await transaction.get(rideRef);

      if (!rideDoc.exists()) {
        throw new Error("Ride not found");
      }

      const ride = rideDoc.data();
      const passengers = ride.passengers || [];
      const passengerIndex = passengers.findIndex((p) => p.userId === passengerId);

      if (passengerIndex === -1) {
        throw new Error("Passenger not found");
      }

      // Remove passenger
      passengers.splice(passengerIndex, 1);

      transaction.update(rideRef, {
        passengers,
        bookedSeats: Math.max(0, ride.bookedSeats - 1),
        availableSeats: Math.min(ride.totalSeats, ride.availableSeats + 1),
        updatedAt: Timestamp.now(),
      });

      const bookingsQuery = query(
        collection(db, "bookings"),
        where("rideId", "==", rideId),
        where("riderId", "==", passengerId)
      );
      const bookingSnap = await getDocs(bookingsQuery);
      if (!bookingSnap.empty) {
        transaction.update(bookingSnap.docs[0].ref, {
          status: "rejected",
          updatedAt: Timestamp.now(),
        });
      }
    });
  } catch (error) {
    throw new Error(`Failed to cancel booking: ${error.message}`);
  }
};

// CANCEL RIDE
export const cancelRide = async (rideId) => {
  try {
    await updateDoc(doc(db, "rides", rideId), {
      status: "cancelled",
      updatedAt: Timestamp.now(),
    });
    const q = query(collection(db, "bookings"), where("rideId", "==", rideId));
    const snapshot = await getDocs(q);
    await Promise.all(
      snapshot.docs.map(d => updateDoc(d.ref, {
        status: "cancelled",
        updatedAt: Timestamp.now(),
      }))
    );
  } catch (error) {
    throw new Error(`Failed to cancel ride: ${error.message}`);
  }
};

export const startRide = async (rideId) => {
  try {
    await updateDoc(doc(db, "rides", rideId), {
      status: "ongoing",
      startedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    throw new Error(`Failed to start ride: ${error.message}`);
  }
};

export const completeRide = async (rideId) => {
  try {
    await updateDoc(doc(db, "rides", rideId), {
      status: "completed",
      completedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    const q = query(collection(db, "bookings"), where("rideId", "==", rideId));
    const snapshot = await getDocs(q);
    await Promise.all(
      snapshot.docs
        .filter(d => d.data().status === "accepted")
        .map(d => updateDoc(d.ref, {
          status: "completed",
          updatedAt: Timestamp.now(),
        }))
    );
  } catch (error) {
    throw new Error(`Failed to complete ride: ${error.message}`);
  }
};

// UPDATE RIDE
export const updateRide = async (rideId, data) => {
  try {
    await updateDoc(doc(db, "rides", rideId), {
      ...data,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    throw new Error(`Failed to update ride: ${error.message}`);
  }
};
