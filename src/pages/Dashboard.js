// Filename: Dashboard.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import logo from "../assets/logo.png";
import logo1 from "../assets/logo1.png";


const API_URL = "http://localhost:8080/api/bookings";

function Dashboard() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);

  // Load localStorage first (so saved bills show instantly), then fetch server and merge
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      alert("You are logged out!");
      navigate("/");
      return;
    }

    // load local copy first (if any)
    const localData = JSON.parse(localStorage.getItem("bookings")) || [];
    if (localData.length > 0) {
      setBookings(localData);
    }

    // fetch server and merge any saved menuBill from local
    axios
      .get(API_URL)
      .then((res) => {
        const server = res.data || [];
        const merged = server.map((s) => {
          const localMatch = localData.find((l) => Number(l.id) === Number(s.id));
          if (localMatch && localMatch.menuBill) {
            return { ...s, menuBill: localMatch.menuBill };
          }
          return s;
        });

        // Filter out past bookings
        const today = new Date();
        const futureBookings = merged.filter((b) => {
          const bookingDate = new Date(b.date);
          bookingDate.setHours(0, 0, 0, 0); // ignore time
          today.setHours(0, 0, 0, 0);
          return bookingDate >= today;
        });

        // Update state & localStorage
        setBookings(futureBookings);
        localStorage.setItem("bookings", JSON.stringify(futureBookings));

        // Optional: delete past bookings from server
        merged.forEach((b) => {
          const bookingDate = new Date(b.date);
          bookingDate.setHours(0, 0, 0, 0);
          if (bookingDate < today) {
            axios.delete(`${API_URL}/${b.id}`).catch(() => { });
          }
        });

      })
      .catch((err) => {
        console.error("Error fetching bookings:", err);
      });
  }, [navigate]);

  // Listen to custom event fired after saving bill in Menu so Dashboard can update while mounted
  useEffect(() => {
    const handler = (e) => {
      if (e?.detail) {
        setBookings(e.detail);
      } else {
        const local = JSON.parse(localStorage.getItem("bookings")) || [];
        if (local.length) setBookings(local);
      }
    };
    window.addEventListener("bookingsUpdated", handler);
    return () => window.removeEventListener("bookingsUpdated", handler);
  }, []);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("isLoggedIn");
      navigate("/");
    }
  };

  // Calculate total charges
  const getTotalCharges = (b) =>
    (b.decorationCharges || 0) +
    (b.menuCharges || 0) +
    (b.staffCharges || 0) +
    (b.halwaiCharges || 0) +
    (b.lightCharges || 0) +
    (b.tentCharges || 0) +
    (b.djCharges || 0) +
    (b.waiterCharges || 0) +
    (b.securityCharges || 0) +
    (b.generatorCharges || 0) +
    (b.serviceCharges || 0) +
    (b.extraCharges || 0);

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200 font-sans">
      {/* Top Navbar */}
      <nav className="bg-white/30 backdrop-blur-md shadow-lg px-8 py-4 flex justify-between items-center border-b border-white/40 relative">
        {/* Left Side Logo (Old One) */}
        <img
          src={logo}
          alt="Bhagirath Seva Sadan"
          className="h-24 w-100 object-contain"
        />

        {/* Centered Logo (New One) */}
        <div className="absolute left-1/2 transform -translate-x-1/2">
          <img
            src={logo1}
            alt="Bhagirath Seva Sadan Center"
            className="h-24 object-contain"
          />
        </div>

        {/* Logout Button on Right */}
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full shadow-md transition"
        >
          Logout
        </button>
      </nav>


      {/* Welcome */}
      <section className="text-center my-10">
        <h2 className="text-4xl font-bold text-gray-800 mb-2">Welcome Back🎉</h2>
      </section>

      {/* Navigation Cards */}
      <section className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12 px-4">
        {[
          { title: "Booking", emoji: "📅", color: "text-blue-500", route: "/booking", desc: "Manage all guest bookings." },
          { title: "Menu", emoji: "🍽️", color: "text-green-500", route: "/menu", desc: "Add or update menu items." },
          { title: "Staff", emoji: "👨‍🍳", color: "text-yellow-500", route: "/staff", desc: "Maintain staff list and duties." },
          { title: "Gallery", emoji: "🖼️", color: "text-purple-500", route: "/gallery", desc: "Update and view photos gallery." },
        ].map((card) => (
          <div
            key={card.title}
            onClick={() => navigate(card.route)}
            className="bg-white shadow-lg rounded-2xl p-6 cursor-pointer transform hover:scale-105 transition duration-300"
          >
            <div className={`text-5xl mb-4 ${card.color}`}>{card.emoji}</div>
            <h3 className={`text-2xl font-semibold mb-2 ${card.color}`}>{card.title}</h3>
            <p className="text-gray-600 text-sm">{card.desc}</p>
          </div>
        ))}

      </section>

      {/* Bookings Table */}
      <section className="max-w-7xl mx-auto bg-white shadow-lg rounded-2xl p-6 mb-12">
        <h3 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          📌 Upcoming Bookings
        </h3>

        {/* Scrollable Table Container */}
        <div className="overflow-x-auto">
          <div className="max-h-96 overflow-y-auto"> {/* 96 ~ 24rem ~ around 5 rows height */}
            <table className="min-w-full border-collapse">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  {[
                    "ID",
                    "Customer",
                    "Mobile",
                    "Type",
                    "Date",
                    "Time",
                    "Total Charges",
                    "Payment Received",
                    "Due Amount",
                    "Menu Action",
                    "Booking Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="border-b border-gray-200 px-4 py-3 text-left text-gray-700 font-medium"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.length > 0 ? (
                  bookings.map((b) => {



                    return (
                      <tr key={b.id} className="hover:bg-gray-50 transition">
                        <td className="border-b px-4 py-2">{b.id}</td>
                        <td className="border-b px-4 py-2">{b.customerName}</td>
                        <td className="border-b px-4 py-2">{b.customerMobile}</td>
                        <td className="border-b px-4 py-2">{b.bookingType}</td>
                        <td className="border-b px-4 py-2">{b.date}</td>
                        <td className="border-b px-4 py-2">{b.time}</td>
                        <td className="border-b px-4 py-2 font-semibold text-gray-800">₹{getTotalCharges(b)}</td>
                        <td className="border-b px-4 py-2 font-semibold text-gray-800">₹{b.paymentReceived || 0}</td>
                        <td className="border-b px-4 py-2 font-semibold text-red-600">₹{getTotalCharges(b) - (b.paymentReceived || 0)}</td>

                        {/* Menu Bill column */}
                        <td className="border-b px-4 py-2">
                          <button
                            onClick={() => {
                              localStorage.setItem("selectedBookingId", b.id);
                              navigate("/menu");
                            }}
                            className="bg-green-400 text-white px-3 py-1 rounded-lg hover:bg-green-500 transition"
                          >
                            {b.menuBill ? "Edit" : "Save"}
                          </button>
                        </td>



                        {/* Actions */}
                        <td className="border-b px-4 py-2 text-center">
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => navigate(`/booking/${b.id}`)}
                              className="bg-green-400 text-white px-3 py-1 rounded-lg hover:bg-green-500 transition"
                            >
                              Edit
                            </button>
                            <button
                              onClick={async () => {
                                if (window.confirm("❌ Are you sure you want to delete this booking?")) {
                                  try {
                                    await axios.delete(`${API_URL}/${b.id}`);
                                    setBookings(bookings.filter((bk) => bk.id !== b.id));
                                    const updatedLocal = (JSON.parse(localStorage.getItem("bookings")) || []).filter((bk) => bk.id !== b.id);
                                    localStorage.setItem("bookings", JSON.stringify(updatedLocal));
                                    alert("✅ Booking deleted successfully!");
                                  } catch (err) {
                                    console.error(err);
                                    alert("❌ Failed to delete booking.");
                                  }
                                }
                              }}
                              className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition"
                            >
                              Remove
                            </button>
                          </div>
                        </td>

                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan="9"
                      className="text-center py-6 text-gray-400"
                    >
                      No bookings yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center text-black-700 py-6">Developed by Arpit Pandey</footer>
    </div>
  );
}

export default Dashboard;
