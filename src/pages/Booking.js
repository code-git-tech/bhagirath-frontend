import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import logo1 from "../assets/logo1.png";

const API_URL = "http://localhost:8080/api/bookings";

function Booking() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [paymentType, setPaymentType] = useState("Cash");
  const [paymentReceived, setPaymentReceived] = useState(0);
  const [bookingId, setBookingId] = useState("");
  const [CustomerName, setCustomerName] = useState("");
  const [CustomerMobile, setCustomerMobile] = useState("");
  const [bookingTypes, setBookingTypes] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const [bookingType, setBookingType] = useState("");
  const [duration, setDuration] = useState("");
  const [decorationCharges, setDecorationCharges] = useState(0);
  const [menuCharges, setMenuCharges] = useState(0);
  const [staffCharges, setStaffCharges] = useState(0);
  const [halwaiCharges, setHalwaiCharges] = useState(0);
  const [lightCharges, setLightCharges] = useState(0);
  const [tentCharges, setTentCharges] = useState(0);
  const [djCharges, setDjCharges] = useState(0);
  const [waiterCharges, setWaiterCharges] = useState(0);
  const [securityCharges, setSecurityCharges] = useState(0);
  const [generatorCharges, setGeneratorCharges] = useState(0);
  const [serviceCharges, setServiceCharges] = useState(0);
  const [extraCharges, setExtraCharges] = useState(0);
  const [Note, setNote] = useState("");

  const [newCharges, setNewCharges] = useState({ decoration: "", menu: "", staff: "", halwai: "" });
  const [showModal, setShowModal] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");

  // Prefill for edit mode
  useEffect(() => {
    if (id) {
      axios.get(`${API_URL}/${id}`)
        .then((res) => {
          const b = res.data || {};
          setBookingId(String(b.id || id));
          setBookingType(b.bookingType || "");
          setCustomerName(b.customerName || "");
          setCustomerMobile(b.customerMobile || "");
          setDuration(b.duration || "");

          setPaymentType(b.paymentType || "Cash");
          setNote(b.note || "");
          setBookingDate(b.date || "");
          setBookingTime(b.time || "");
          setDecorationCharges(b.decorationCharges || 0);
          setMenuCharges(b.menuCharges || 0);
          setStaffCharges(b.staffCharges || 0);
          setHalwaiCharges(b.halwaiCharges || 0);
          setLightCharges(b.lightCharges || 0);
          setTentCharges(b.tentCharges || 0);
          setDjCharges(b.djCharges || 0);
          setWaiterCharges(b.waiterCharges || 0);
          setSecurityCharges(b.securityCharges || 0);
          setGeneratorCharges(b.generatorCharges || 0);
          setServiceCharges(b.serviceCharges || 0);
          setExtraCharges(b.extraCharges || 0);
          setIsSaved(false);
        })
        .catch((err) => console.error("Error fetching booking:", err));
    }
  }, [id]);

  useEffect(() => {
  const fetchBookingTypes = async () => {
    try {
      console.log("Fetching booking types from:", "http://localhost:8080/api/bookingTypes");
      const res = await axios.get("http://localhost:8080/api/bookingTypes");
      console.log("Booking types received:", res.data);
      setBookingTypes(res.data);
    } catch (error) {
      console.error("Failed to fetch booking types:", error);
      if (error.code === 'ERR_NETWORK') {
        alert("Cannot connect to server. Please make sure the backend is running on http://localhost:8080");
      }
    }
  };
  fetchBookingTypes();
}, []);

  useEffect(() => {
    const selected = bookingTypes.find((bt) => bt.name === bookingType);
    if (selected) {
      setDecorationCharges(selected.decoration || 0);
      setMenuCharges(selected.menu || 0);
      setStaffCharges(selected.staff || 0);
      setHalwaiCharges(selected.halwai || 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingType]);


  const totalCharges =
    Number(decorationCharges) +
    Number(menuCharges) +
    Number(staffCharges) +
    Number(halwaiCharges) +
    Number(lightCharges) +
    Number(tentCharges) +
    Number(djCharges) +
    Number(waiterCharges) +
    Number(securityCharges) +
    Number(generatorCharges) +
    Number(serviceCharges) +
    Number(extraCharges);

  // Save booking
  const handleSave = async () => {
    // 1️⃣ Check required fields
    if (!bookingType || !duration || !CustomerName || !CustomerMobile || !paymentType) {
      alert("⚠️ Please fill all fields before saving!");
      return;
    }

    // 2️⃣ Validate mobile number (must be 10 digits)
    if (!/^\d{10}$/.test(CustomerMobile)) {
      alert("⚠️ Enter a valid 10-digit mobile number!");
      return;
    }

    // 3️⃣ Optional: Validate date & time
    if (!bookingDate || !bookingTime) {
      alert("⚠️ Please select date and time!");
      return;
    }

      // 4️⃣ Check if selected date is in the past
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selectedDate = new Date(bookingDate);
  if (selectedDate < today) {
    alert("⚠️ You cannot select a past date for booking!");
    return; // stop saving
  }

    const bookingData = {
      bookingId, bookingType, customerName: CustomerName, customerMobile: CustomerMobile,
      duration, decorationCharges, menuCharges, staffCharges, halwaiCharges, lightCharges,
      tentCharges, djCharges, waiterCharges, securityCharges, generatorCharges, serviceCharges,
      extraCharges, note: Note, paymentReceived, paymentType, date: bookingDate, time: bookingTime
    };

    try {
      if (id) {
        const res = await axios.put(`${API_URL}/${id}`, bookingData);
        setBookingId(res.data.id);
        alert("✅ Booking updated successfully!");
        navigate("/Dashboard")
      } else {
        const res = await axios.post(API_URL, bookingData);
        setBookingId(res.data.id);
        alert("✅ Booking saved successfully!");
        navigate("/Dashboard")
      }
      setIsSaved(true);
    } catch (error) {
      alert("❌ Failed to save booking! Check console.");
      navigate("/Dashboard")
    }
  };

  const handleEdit = () => setIsSaved(false);
  const handleCancel = () => { if (window.confirm("Are you sure you want to cancel this booking?")) navigate("/Dashboard"); };

  const handleAddBookingType = async () => {
    if (!newTypeName.trim() || newCharges.decoration === "" || newCharges.menu === "" || newCharges.staff === "") {
      alert("Please fill all fields.");
      return;
    }

    try {
      const res = await axios.post("http://localhost:8080/api/bookingTypes", {
        name: newTypeName.trim(),
        decoration: parseFloat(newCharges.decoration),
        menu: parseFloat(newCharges.menu),
        staff: parseFloat(newCharges.staff),
        halwai: parseFloat(newCharges.halwai) || 0,
      });
      setBookingTypes([...bookingTypes, res.data]);
      setNewTypeName("");
      setNewCharges({ decoration: "", menu: "", staff: "", halwai: "" });
      setShowModal(false);
    } catch (error) {
      console.error("Failed to save new booking type:", error);
      alert("Failed to save new booking type. Check console.");
    }
  };

  const handlePrint = () => {

    const printContent = `
<html>
  <head>
    <title>Booking Invoice</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 20px; color: #333; }

      h2 { 
        text-align: center; 
        color: #e00e0eff; 
        margin-bottom: 5px; 
        font-size: 36px; 
        font-weight: bold; 
      }

      h3 { 
        text-align: center; 
        margin: 0; 
        font-size: 24px; 
        color: #34495e;
      }

      p { margin: 5px 0; }

      .header { text-align: center; margin-bottom: 20px; }

      /* Booking summary card */
      .summary-card {
        background: #f9f9f9;
        border: 1px solid #ddd;
        border-radius: 8px;
        padding: 15px;
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 20px;
        box-shadow: 1px 1px 6px rgba(0,0,0,0.1);
      }

      .summary-card div {
        width: 48%;
        font-size: 14px;
      }

      /* Table styles */
      table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
        margin-top: 15px;
      }

      table, th, td {
        border: 1px solid #ddd;
        padding: 10px;
        text-align: left;
      }

      th { background-color: #f2f2f2; }

      tr, td, th { page-break-inside: avoid; word-wrap: break-word; }

      .total { font-weight: bold; background: #f9f9f9; }

      .footer {
        margin-top: 20px;
        text-align: center;
        font-size: 14px;
        color: #555;
        page-break-inside: avoid;
      }

      h4 { margin: 10px 0; }

      @media print {
        body { -webkit-print-color-adjust: exact; font-size: 12px; }
        table { page-break-inside: avoid; font-size: 12px; }
        .footer { page-break-inside: avoid; }
      }
    </style>
  </head>
  <body>
<div class="header">
<img src="${logo1}" alt="Bhagirath Seva Sadan" style="width:100%; max-height:150px; object-fit:contain; display:block; margin:0 auto;" />
 
</div>

    <!-- Booking Summary Card -->
    <div class="summary-card">
      <div><strong>Date:</strong> ${bookingDate}</div>
      <div><strong>Booking ID:</strong> ${bookingId}</div>
      <div><strong>Booking Type:</strong> ${bookingType}</div>
      <div><strong>Customer Name:</strong> ${CustomerName}</div>
      <div><strong>Customer Mobile:</strong> ${CustomerMobile}</div>
      <div><strong>Duration:</strong> ${duration}</div>
      <div><strong>Payment Type:</strong> ${paymentType}</div>
    </div>

    <!-- Charges Table -->
    <table>
      <tr>
        <th>Description</th>
        <th>Amount (₹)</th>
      </tr>
      <tr><td>Decoration Charges</td><td>${decorationCharges}</td></tr>
      <tr><td>Menu Charges</td><td>${menuCharges}</td></tr>
      <tr><td>Staff Charges</td><td>${staffCharges}</td></tr>
      <tr><td>Halwai Charges</td><td>${halwaiCharges}</td></tr>
      <tr><td>Light Charges</td><td>${lightCharges}</td></tr>
      <tr><td>Tent Charges</td><td>${tentCharges}</td></tr>
      <tr><td>DJ Charges</td><td>${djCharges}</td></tr>
      <tr><td>Waiter Charges</td><td>${waiterCharges}</td></tr>
      <tr><td>Security Guard Charges</td><td>${securityCharges}</td></tr>
      <tr><td>Generator Charges</td><td>${generatorCharges}</td></tr>
      <tr><td>Service Charges</td><td>${serviceCharges}</td></tr>
      <tr><td>Extra Charges</td><td>${extraCharges}</td></tr>
      <tr><td>Note</td><td>${Note}</td></tr>
      <tr class="total">
        <td>Total</td>
        <td>₹${totalCharges}</td>
      </tr>
    </table>

    <div class="footer">
      <h4>=====================================================================</h4>
      <p>Thank you for booking with Bhagirath Seva Sadan!</p>
      <p>Contact: +91-XXXXXXXXXX</p>
    </div>
  </body>
</html>
`;

    const printWindow = window.open("", "", "width=800,height=600");
    printWindow.document.open();
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };


  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto bg-white shadow-lg rounded-xl p-8">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-8">
          {id ? "Edit Booking" : "Event Booking Form"}
        </h2>

        {/* Booking Info Card */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-gray-700 font-medium mb-1 block">Booking ID</label>
            <input type="text" value={bookingId || "Auto-generated"} readOnly
              className="w-full border p-2 rounded bg-gray-100 text-gray-600" />
          </div>
          <div>
            <label className="text-gray-700 font-medium mb-1 block">Booking Type</label>
            <select value={bookingType} onChange={(e) => setBookingType(e.target.value)} disabled={isSaved}
              className="w-full border p-2 rounded">
              <option value="">Select Type</option>
              {bookingTypes.map((bt, i) => <option key={i} value={bt.name}>{bt.name}</option>)}
            </select>
            <button className="text-blue-600 text-sm mt-1 underline" onClick={() => setShowModal(true)}>+ Add New Type</button>
          </div>
          <div>
            <label className="text-gray-700 font-medium mb-1 block">Duration</label>
            <select value={duration} onChange={(e) => setDuration(e.target.value)} disabled={isSaved}
              className="w-full border p-2 rounded">
              <option value="">Select Duration</option>
              <option value="oneday">One Day</option>
              <option value="twoday">Two Day</option>
              <option value="threeday">Three Day</option>
              <option value="more">More than Three Day</option>
            </select>
          </div>
          <div>
            <label className="text-gray-700 font-medium mb-1 block">Date</label>
            <input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)}
              className="w-full border p-2 rounded" />
          </div>
          <div>
            <label className="text-gray-700 font-medium mb-1 block">Time</label>
            <input type="time" value={bookingTime} onChange={(e) => setBookingTime(e.target.value)}
              className="w-full border p-2 rounded" />
          </div>
          <div>
            <label className="text-gray-700 font-medium mb-1 block">No. of Staff</label>
            <input type="number" className="w-full border p-2 rounded" />
          </div>
        </div>

        {/* Charges Section */}
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Charges</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            { label: "Decoration Charges", value: decorationCharges, setter: setDecorationCharges },
            { label: "Menu Charges", value: menuCharges, setter: setMenuCharges },
            { label: "Staff Charges", value: staffCharges, setter: setStaffCharges },
            { label: "Halwai Charges", value: halwaiCharges, setter: setHalwaiCharges },
            { label: "Light Charges", value: lightCharges, setter: setLightCharges },
            { label: "Tent Charges", value: tentCharges, setter: setTentCharges },
            { label: "DJ Charges", value: djCharges, setter: setDjCharges },
            { label: "Waiter Charges", value: waiterCharges, setter: setWaiterCharges },
            { label: "Security Guard Charges", value: securityCharges, setter: setSecurityCharges },
            { label: "Generator Charges", value: generatorCharges, setter: setGeneratorCharges },
            { label: "Service Charges", value: serviceCharges, setter: setServiceCharges },
            { label: "Extra Charges", value: extraCharges, setter: setExtraCharges },
          ].map((item, idx) => (
            <div key={idx}>
              <label className="block font-medium text-gray-700">{item.label}</label>
              <input type="number" value={item.value} disabled={isSaved}
                onChange={(e) => item.setter(Number(e.target.value) || 0)}
                onFocus={(e) => e.target.select()}
                className="w-full border p-2 rounded" />
            </div>
          ))}
        </div>

        {/* Customer Info */}
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Customer Info</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block font-medium text-gray-700">Customer Name</label>
            <input type="text" value={CustomerName} onChange={(e) => setCustomerName(e.target.value)}
              className="w-full border p-2 rounded" placeholder="Full Name" />
          </div>
          <div>
            <label className="block font-medium text-gray-700">Customer Mobile</label>
            <input
              type="tel"
              value={CustomerMobile}
              onChange={(e) => {
                // remove non-digits and limit to 10
                const value = e.target.value.replace(/\D/g, "");
                setCustomerMobile(value.slice(0, 10));
              }}
              className="w-full border p-2 rounded"
              placeholder="Mobile Number"
            />
          </div>

        </div>

        {/* Payment Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block font-medium text-gray-700">Total Charges</label>
            <input type="number" value={totalCharges} readOnly
              className="w-full border p-2 rounded bg-gray-100" />
          </div>
          <div>
            <label className="block font-medium text-gray-700">Payment Received (₹)</label>
            <input
              type="number"
              value={paymentReceived}
              onChange={(e) => setPaymentReceived(Number(e.target.value) || 0)}
              onFocus={(e) => e.target.select()}
              className="w-full border p-2 rounded"
              placeholder="Enter amount received"
            />
          </div>


          <div>
            <label className="block font-medium text-gray-700">Note</label>
            <input type="text" value={Note} onChange={(e) => setNote(e.target.value)}
              placeholder="Any remarks..." className="w-full border p-2 rounded" />
          </div>
        </div>

        {/* Payment Type */}
        <div className="mb-6">
          <label className="block font-medium text-gray-700 mb-2">Payment Type</label>
          <select value={paymentType} onChange={(e) => setPaymentType(e.target.value)}
            disabled={isSaved} className="w-full border p-2 rounded">
            <option value="Cash">Cash</option>
            <option value="Credit Card">Credit Card</option>
            <option value="UPI">UPI</option>

          </select>
        </div>



        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center gap-4 mt-6">
          <button onClick={handleSave} disabled={isSaved} className={`px-6 py-2 rounded text-white ${isSaved ? "bg-gray-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}>Save</button>
          <button onClick={handleEdit} disabled={!isSaved} className={`px-6 py-2 rounded text-white ${!isSaved ? "bg-gray-400 cursor-not-allowed" : "bg-yellow-500 hover:bg-yellow-600"}`}>Edit Booking</button>
          <button onClick={handleCancel} className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600">Cancel Booking</button>
          <button onClick={handlePrint} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">Print</button>
        </div>

        {/* Add Booking Type Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
            <div className="bg-white p-6 rounded-xl shadow-lg w-96">
              <h3 className="text-lg font-bold mb-4 text-center">Add New Booking Type</h3>
              <div className="space-y-3">
                <input type="text" value={newTypeName} onChange={(e) => setNewTypeName(e.target.value)}
                  placeholder="Type Name" className="w-full p-2 border rounded" />
                <input type="number" value={newCharges.decoration} onChange={(e) => setNewCharges({ ...newCharges, decoration: e.target.value })}
                  placeholder="Decoration Charges" className="w-full p-2 border rounded" />
                <input type="number" value={newCharges.menu} onChange={(e) => setNewCharges({ ...newCharges, menu: e.target.value })}
                  placeholder="Menu Charges" className="w-full p-2 border rounded" />
                <input type="number" value={newCharges.staff} onChange={(e) => setNewCharges({ ...newCharges, staff: e.target.value })}
                  placeholder="Staff Charges" className="w-full p-2 border rounded" />
                <input type="number" value={newCharges.halwai} onChange={(e) => setNewCharges({ ...newCharges, halwai: e.target.value })}
                  placeholder="Halwai Charges" className="w-full p-2 border rounded" />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-400 text-white rounded">Cancel</button>
                <button onClick={handleAddBookingType} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Add</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Booking;
