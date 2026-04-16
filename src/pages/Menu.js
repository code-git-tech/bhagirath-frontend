import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import logo1 from "../assets/logo1.png";

// ==================== CONSTANTS ====================
const API_BASE = "http://localhost:8080/api";

// ==================== MAIN COMPONENT ====================
export default function Menu() {
  // ==================== STATE MANAGEMENT ====================
  const [categories, setCategories] = useState([]); // All categories with items
  const [selectedCategory, setSelectedCategory] = useState(null); // Currently selected category
  const [categorySearch, setCategorySearch] = useState(""); // Search filter for categories
  const [itemSearch, setItemSearch] = useState(""); // Global search for items
  const [selectedItems, setSelectedItems] = useState([]); // Cart/billing items
  const [loading, setLoading] = useState(false); // Loading state
  const [error, setError] = useState(""); // Error messages

  const navigate = useNavigate(); // hook to navigate back to dashboard
  

  // Modal states
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showUpdatePriceModal, setShowUpdatePriceModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);

  // Form states
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newItem, setNewItem] = useState({
    name: "",
    imagePath: "",
    price: "",
    categoryId: null,
  });
  const [itemToUpdate, setItemToUpdate] = useState(null);
  const [updatedPrice, setUpdatedPrice] = useState("");
  const formData = new FormData();

  // Customer booking states
  const [selectedBookingId, setSelectedBookingId] = useState("");
  const savedBookings = JSON.parse(localStorage.getItem("bookings")) || [];

  // ✅ Memoize fetchData so that it doesn't change on every render
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [catRes, menuRes] = await Promise.all([
  axios.get(`${API_BASE}/categories`),
  axios.get(`${API_BASE}/uploads`) // ✅ correct
]);

      const items = menuRes.data || [];

      const updatedCategories = catRes.data.map((cat) => ({
        ...cat,
        items: items.filter((item) => {
          const itemCatId = item?.category?.id ?? item?.categoryId ?? item?.category_id;
          return Number(itemCatId) === Number(cat.id);
        }),
      }));

      setCategories(updatedCategories);

      if (!selectedCategory && updatedCategories.length > 0) {
        setSelectedCategory(updatedCategories[0]);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]); // ✅ Add only what is needed here (selectedCategory)

  // ✅ useEffect now uses stable fetchData
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
  const sel = localStorage.getItem("selectedBookingId");
  if (!sel) return;

  const bookings = getSavedBookings();
  const booking = bookings.find((b) => Number(b.id) === Number(sel));
  if (booking?.menuBill) {
    setSelectedItems(booking.menuBill.items.map((i) => ({ ...i })));
    setSelectedBookingId(sel);
  }
  // clear so that on refresh it doesn't reload automatically
  localStorage.removeItem("selectedBookingId");
}, []);


  const getSavedBookings = () =>
  JSON.parse(localStorage.getItem("bookings")) || [];




  // ==================== CATEGORY MANAGEMENT ===========================================

  //  Adds a new category to the system
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      setError("Category name is required");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${API_BASE}/categories`,
        { name: newCategoryName },
        { headers: { "Content-Type": "application/json" } }
      );

      const newCat = { ...res.data, items: [] };
      setCategories((prev) => [...prev, newCat]);
      setSelectedCategory(newCat);
      setNewCategoryName("");
      setShowAddCategoryModal(false);
      setError("");
    } catch (err) {
      console.error("Error adding category:", err);
      setError("Failed to add category. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Deletes a category and all its items
   */
  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm("⚠️ This will delete the category and all its items. Continue?")) {
      return;
    }

    setLoading(true);
    try {
      await axios.delete(`${API_BASE}/categories/${categoryId}`);
      setCategories((prev) => prev.filter((cat) => cat.id !== categoryId));

      // Reset selected category if it was deleted
      if (selectedCategory?.id === categoryId) {
        const remainingCategories = categories.filter(cat => cat.id !== categoryId);
        setSelectedCategory(remainingCategories.length > 0 ? remainingCategories[0] : null);
      }
      setError("");
    } catch (err) {
      console.error("Error deleting category:", err);
      setError("Failed to delete category. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ==================== ITEM MANAGEMENT ====================
  /**
   * Adds a new item to the selected category
   */
  const handleAddItem = async () => {
    if (!newItem.name || !newItem.price || !newItem.categoryId) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/uploads`, {
        name: newItem.name,
        price: Number(newItem.price),
        categoryId: newItem.categoryId,
        imagePath: newItem.imagePath,
      });

      // Update categories with new item
      setCategories((prev) =>
        prev.map((cat) =>
          Number(cat.id) === Number(res.data.categoryId)
            ? { ...cat, items: [...cat.items, res.data] }
            : cat
        )
      );

      // Update selected category if it matches
      if (selectedCategory?.id === res.data.categoryId) {
        setSelectedCategory((prev) => ({
          ...prev,
          items: [...prev.items, res.data],
        }));
      }

      // Reset form and close modal
      setNewItem({ name: "", price: "", categoryId: "", imagePath: "" });
      setShowAddItemModal(false);
      setError("");
    } catch (err) {
      console.error("Error adding item:", err);
      setError("Failed to add item. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Deletes an item from the system
   */
  const handleDeleteItem = async (itemId) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    setLoading(true);
    try {
      await axios.delete(`${API_BASE}/uploads/${itemId}`);

      // Update categories
      setCategories((prev) =>
        prev.map((cat) => ({
          ...cat,
          items: cat.items.filter((i) => i.id !== itemId),
        }))
      );

      // Update selected category
      if (selectedCategory) {
        setSelectedCategory((prev) => ({
          ...prev,
          items: prev.items.filter((i) => i.id !== itemId),
        }));
      }
      setError("");
    } catch (err) {
      console.error("Error deleting item:", err);
      setError("Failed to delete item. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Updates the price of an item
   */
  const handleUpdatePrice = async () => {
    if (!itemToUpdate || !updatedPrice || updatedPrice <= 0) {
      setError("Please provide a valid price");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.put(
        `${API_BASE}/uploads/${itemToUpdate.id}/price`,
        { price: Number(updatedPrice) }
      );

      // Update categories with new price
      setCategories((prev) =>
        prev.map((cat) => ({
          ...cat,
          items: cat.items.map((i) =>
            i.id === itemToUpdate.id ? { ...i, price: res.data.price } : i
          ),
        }))
      );

      // Update selected category
      if (selectedCategory) {
        setSelectedCategory((prev) => ({
          ...prev,
          items: prev.items.map((i) =>
            i.id === itemToUpdate.id ? { ...i, price: res.data.price } : i
          ),
        }));
      }

      // Reset form and close modal
      setShowUpdatePriceModal(false);
      setUpdatedPrice("");
      setItemToUpdate(null);
      setError("");
    } catch (err) {
      console.error("Error updating price:", err);
      setError("Failed to update price. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ==================== IMAGE UPLOAD ====================
  /**
   * Handles image upload for new items
   */
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size should be less than 5MB");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/file-upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setNewItem((prev) => ({
        ...prev,
        imagePath: `${API_BASE}/file-upload/images/${res.data}`,
      }));
      setError("");
    } catch (err) {
      console.error("Image upload failed:", err);
      setError("Failed to upload image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ==================== BILLING FUNCTIONS ====================
  /**
   * Adds item to cart/bill
   */
  const handleSelectItem = (item) => {
    setSelectedItems((prev) => {
      const existingItem = prev.find((i) => i.id === item.id);
      if (existingItem) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  /**
   * Updates item quantity in cart
   */
  const updateItemQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveSelected(itemId);
      return;
    }

    setSelectedItems((prev) =>
      prev.map((i) =>
        i.id === itemId ? { ...i, quantity: newQuantity } : i
      )
    );
  };

  /**
   * Removes item from cart
   */
  const handleRemoveSelected = (id) => {
    setSelectedItems((prev) => prev.filter((i) => i.id !== id));
  };

  /**
   * Clears entire cart
   */
  const clearCart = () => {
    if (window.confirm("Are you sure you want to clear the cart?")) {
      setSelectedItems([]);
    }
  };

  // ==================== BILL PRINTING ====================
  /**
   * Generates and prints bill for selected customer
   */
  const handlePrintBill = () => {
    if (!selectedBookingId) {
      setError("Please select a customer first");
      return;
    }

    if (selectedItems.length === 0) {
      setError("Cart is empty. Add items to generate bill");
      return;
    }

    const booking = savedBookings.find(
      (b) => b.id === parseInt(selectedBookingId)
    );

    if (!booking) {
      setError("Customer not found");
      return;
    }

    // Generate bill HTML
    const billRows = selectedItems
      .map(
        (item, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${item.name}</td>
          <td>${item.quantity}</td>
          <td>₹${item.price}</td>
          <td>₹${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
      `
      )
      .join("");

    const grandTotal = selectedItems.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0
    );

   const billHTML = `
<html>
  <head>
    <title>Menu Bill - ${booking.customerName}</title>
    <style>
      body { 
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
        padding: 20px; 
        background: #f8f9fa; 
        margin: 0;
      }
      .bill-container { 
        max-width: 600px; 
        margin: auto; 
        background: #fff; 
        padding: 30px;
        border: 2px solid #333; 
        border-radius: 15px; 
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      }
      .header { 
        position: relative; 
        text-align: center; 
        border-bottom: 3px double #333; 
        padding-bottom: 15px; 
        margin-bottom: 20px; 
      }
      .header img {
        width: 100%;
        max-height: 150px;
        object-fit: contain;
        display: block;
        margin: 0 auto;
      }
      .header .date {
        position: absolute;
        top: 10px;
        right: 10px;
        margin: 0;
        font-size: 14px;
        font-weight: bold;
      }
      .header h1 { 
        margin: 0; 
        color: #2c3e50; 
        font-size: 28px; 
        font-weight: bold; 
      }
      .header .subtitle { 
        color: #7f8c8d; 
        font-size: 16px; 
        margin: 5px 0; 
      }
      .customer-info { 
        background: #f8f9fa; 
        padding: 15px; 
        border-radius: 8px; 
        margin-bottom: 20px; 
      }
      .customer-info p { 
        margin: 5px 0; 
        font-size: 14px; 
      }
      table { 
        width: 100%; 
        border-collapse: collapse; 
        margin: 20px 0; 
      }
      th { 
        background: #34495e; 
        color: #fff; 
        padding: 12px 8px; 
        text-align: center; 
        font-weight: bold; 
      }
      td { 
        border: 1px solid #ddd; 
        padding: 10px 8px; 
        text-align: center; 
      }
      tr:nth-child(even) { 
        background: #f2f2f2; 
      }
      .total-section { 
        text-align: right; 
        font-size: 16px; 
        margin-top: 20px; 
        padding: 15px; 
        background: #f8f9fa; 
        border-radius: 8px; 
      }
      .grand-total { 
        font-size: 20px; 
        font-weight: bold; 
        color: #2c3e50; 
        margin-top: 10px; 
        padding-top: 10px; 
        border-top: 2px solid #34495e; 
      }
      .footer { 
        text-align: center; 
        margin-top: 30px; 
        font-size: 14px; 
        color: #555; 
        padding-top: 15px; 
      }
      @media print {
        body { background: white; }
        .bill-container { box-shadow: none; border: 1px solid #333; }
      }
    </style>
  </head>
  <body>
    <div class="bill-container">
      <div class="header">
        <img src="${logo1}" alt="Bhagirath Seva Sadan" />
        <p class="subtitle">Menu Bill</p>
      </div>
      
   <div class="customer-info" style="
  background: linear-gradient(135deg, #ffffff, #f0f4f8);
  padding: 20px;
  border-radius: 15px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.1);
  margin-bottom: 25px;
  border: 1px solid #d1d9e6;
  font-size: 14px;
  line-height: 1.6;
">
  <p style="margin:5px 0;"><strong>Booking Date:</strong> ${booking.date}</p>
  <p style="margin:5px 0;"><strong>Event Type:</strong> ${booking.bookingType}</p>
  <p style="margin:5px 0;"><strong>Customer Name:</strong> ${booking.customerName}</p>
  <p style="margin:5px 0;"><strong>Mobile Number:</strong> ${booking.customerMobile}</p>
</div>

      
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Item Name</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${billRows}
        </tbody>
      </table>
      
      <div class="total-section">
        <p>Total Items: ${selectedItems.reduce((sum, i) => sum + i.quantity, 0)}</p>
        <p class="grand-total">Grand Total: ₹${grandTotal.toFixed(2)}</p>
      </div>
      
      <div class="footer">
        <p>Thank you for visiting Bhagirath Seva Sadan! 🙏</p>
      </div>
    </div>
  </body>
</html>
`;

    // Open print window
    const billWindow = window.open("", "_blank", "width=800,height=600");
    if (!billWindow || billWindow.closed || typeof billWindow.closed === "undefined") {
      setError("Popup blocked! Please allow popups for this site");
      return;
    }

    billWindow.document.write(billHTML);
    billWindow.document.close();
    billWindow.print();

   
  };
const handleSaveBill = () => {
  if (!selectedBookingId) {
    setError("Please select a customer first");
    return;
  }
  if (selectedItems.length === 0) {
    setError("Cart is empty. Cannot save bill");
    return;
  }

  const bookings = getSavedBookings();
  const updated = bookings.map((b) =>
    Number(b.id) === Number(selectedBookingId)
      ? {
          ...b,
          menuBill: {
            items: selectedItems,
            total: selectedItems.reduce(
              (s, it) => s + it.price * it.quantity,
              0
            ),
            savedAt: new Date().toISOString(),
            billNo: `BILL-${Date.now()}`,
          },
        }
      : b
  );

  localStorage.setItem("bookings", JSON.stringify(updated));

  // Fire custom event so Dashboard updates while mounted
  window.dispatchEvent(new CustomEvent("bookingsUpdated", { detail: updated }));

  setError("");
  alert("✅ Bill saved successfully!");
  navigate("/dashboard"); // redirect user back to dashboard
};


  // ==================== COMPUTED VALUES ====================
  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filteredItems = itemSearch
    ? categories.flatMap((cat) =>
      cat.items.filter((item) =>
        item.name.toLowerCase().includes(itemSearch.toLowerCase())
      )
    )
    : selectedCategory?.items || [];

  const totalItems = selectedItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  // ==================== RENDER COMPONENT ====================
  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* ==================== SIDEBAR (Categories) ==================== */}
      <div className="w-80 bg-white shadow-2xl flex flex-col border-r border-gray-200">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <h2 className="text-2xl font-bold text-center">Categories</h2>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <input
              type="text"
              placeholder="Search categories"
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            {categorySearch && (
              <button
                onClick={() => setCategorySearch("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Categories List */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading categories...</span>
            </div>
          ) : filteredCategories.length > 0 ? (
            <div className="space-y-2">
              {filteredCategories.map((cat) => (
                <div
                  key={cat.id}
                  className={`flex items-center justify-between p-3 rounded-lg border-2 transition-all duration-200 cursor-pointer ${selectedCategory?.id === cat.id
                    ? "bg-blue-50 border-blue-500 shadow-md"
                    : "bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300"
                    }`}
                >
                  <div
                    onClick={() => {
                      setSelectedCategory(cat);
                      setItemSearch("");
                    }}
                    className="flex-1"
                  >
                    <span className={`font-medium ${selectedCategory?.id === cat.id ? "text-blue-700" : "text-gray-700"
                      }`}>
                      {cat.name}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {cat.items?.length || 0} items
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCategory(cat.id);
                    }}
                    className="ml-2 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete category"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7H5a2 2 0 00-2 2v12a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2z" />
              </svg>
              <p className="mt-2">No categories found</p>
              <p className="text-sm">Create your first category</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="p-4 border-t border-gray-200 space-y-3 bg-gray-50">
          <button
            onClick={() => setShowAddCategoryModal(true)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Category
          </button>
          <button
            onClick={() => setShowAddItemModal(true)}
            disabled={!selectedCategory}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Item
          </button>
        </div>
      </div>

      {/* ==================== MAIN CONTENT (Items) ==================== */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {itemSearch
                  ? `Search Results (${filteredItems.length} items)`
                  : selectedCategory?.name || "Select a Category"
                }
              </h1>
              <p className="text-gray-600 mt-1">
                {itemSearch
                  ? `Showing results for "${itemSearch}"`
                  : selectedCategory
                    ? `${selectedCategory.items?.length || 0} items available`
                    : "Choose a category to view items"
                }
              </p>
            </div>

            {/* Global Item Search */}
            <div className="relative w-80">
              <input
                type="text"
                placeholder="Search items"
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              {itemSearch && (
                <button
                  onClick={() => setItemSearch("")}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Items Grid */}
        <div className="flex-1 p-6 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading items...</p>
              </div>
            </div>
          ) : filteredItems?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden border border-gray-200 w-full"
                >
                  {/* Item Image */}
                  <div className="h-24 bg-gray-100 overflow-hidden">
                    <img
                      src={item.imagePath || "/api/placeholder/300/200"}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                      onError={(e) => {
                        e.target.src = "/api/placeholder/300/200";
                      }}
                    />
                  </div>

                  {/* Item Details */}
                  <div className="p-2">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">                      {item.name}
                    </h3>
                    <p className="text-lg font-bold text-green-600 mb-3">₹{item.price}
                    </p>

                    {/* Action Buttons */}
                    <div className="space-y-2">
                      <button
                        onClick={() => handleSelectItem(item)}
                        className="w-full bg-green-500 hover:bg-green-600 text-white font-medium py-0.5 px-2 rounded-md text-xs"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Add to Cart
                      </button>

                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setItemToUpdate(item);
                            setUpdatedPrice(item.price.toString());
                            setShowUpdatePriceModal(true);
                          }}
                          className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-1 px-2 rounded-md text-xs">                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit
                        </button>

                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
                              handleDeleteItem(item.id);
                            }
                          }}
                          className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-3 rounded-lg">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <h3 className="mt-4 text-xl font-medium text-gray-900">
                  {itemSearch ? "No items found" : "No items in this category"}
                </h3>
                <p className="mt-2 text-gray-500">
                  {itemSearch
                    ? `Try searching with different keywords`
                    : selectedCategory
                      ? "Add your first item to this category"
                      : "Select a category to view items"
                  }
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==================== CART/BILLING SIDEBAR ==================== */}
      <div className="w-96 bg-white shadow-2xl border-l border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-green-600 to-green-700 text-white">
          <h2 className="text-2xl font-bold text-center">Cart & Billing</h2>
        
        </div>

        {/* Customer Selection */}
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Customer:
          </label>
          <select
            value={selectedBookingId}
            onChange={(e) => setSelectedBookingId(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">-- Select Customer --</option>
            {savedBookings.map((booking) => (
              <option key={booking.id} value={booking.id}>
                {booking.customerName} - {booking.customerMobile} ({booking.date})
              </option>
            ))}
          </select>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {selectedItems.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v5a2 2 0 01-2 2H9a2 2 0 01-2-2v-5m6-5V6a2 2 0 00-2-2H9a2 2 0 00-2 2v2" />
              </svg>
              <p className="mt-4 text-gray-500">Your cart is empty</p>
              <p className="text-sm text-gray-400">Add items to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedItems.map((item) => (
                <div key={item.id} className="bg-gray-50 rounded-lg p-3 border">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900 flex-1 mr-2">
                      {item.name}
                    </h4>
                    <button
                      onClick={() => handleRemoveSelected(item.id)}
                      className="text-red-500 hover:text-red-700 p-1"
                      title="Remove item"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                        </svg>
                      </button>

                      <span className="w-8 text-center font-medium">{item.quantity}</span>

                      <button
                        onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-gray-600">₹{item.price} each</p>
                      <p className="font-bold text-green-600">₹{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Totals and Actions */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          {selectedItems.length > 0 && (
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Total Items:</span>
                <span>{totalItems}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Grand Total:</span>
                <span className="text-green-600">₹{totalPrice.toFixed(2)}</span>
              </div>
            </div>
          )}

{/* Action Buttons */}
<div className="space-y-2">
  {selectedItems.length > 0 && (
    <button
      onClick={clearCart}
      className="w-full bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
    >
      Clear Cart
    </button>
  )}

  {/* Buttons Row */}
<div className="flex space-x-2">
  <button
    onClick={handlePrintBill}
    disabled={selectedItems.length === 0 || !selectedBookingId}
    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold py-2 px-3 rounded-lg text-sm"
  >
    Print
  </button>

  <button
    onClick={handleSaveBill}
    disabled={selectedItems.length === 0 || !selectedBookingId}
    className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-bold py-2 px-3 rounded-lg text-sm"
  >
    💾 Save
  </button>
</div>

</div>


          {/* Footer */}
          <p className="text-center text-xs text-gray-500 mt-4 pt-3 border-t border-gray-200">
            Thank you for visiting! 🙏
          </p>
        </div>
      </div>

      {/* ==================== ERROR DISPLAY ==================== */}
      {error && (
        <div className="fixed top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg z-50">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="ml-4 text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* ==================== MODALS ==================== */}

      {/* Add Category Modal */}
      {showAddCategoryModal && (
        <Modal
          title="Add New Category"
          onClose={() => {
            setShowAddCategoryModal(false);
            setNewCategoryName("");
            setError("");
          }}
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category Name *
              </label>
              <input
                type="text"
                placeholder="Enter category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowAddCategoryModal(false);
                  setNewCategoryName("");
                  setError("");
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCategory}
                disabled={!newCategoryName.trim() || loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg transition-colors"
              >
                {loading ? "Adding..." : "Add Category"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Item Modal */}
      {showAddItemModal && (
        <Modal
          title="Add New Item"
          onClose={() => {
            setShowAddItemModal(false);
            setNewItem({ name: "", price: "", categoryId: "", imagePath: "" });
            setError("");
          }}
        >
          <div className="space-y-4">
            {/* Item Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Item Name *
              </label>
              <input
                type="text"
                placeholder="Enter item name"
                value={newItem.name}
                onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Item Image
              </label>
              {newItem.imagePath && (
                <div className="mb-3">
                  <img
                    src={newItem.imagePath}
                    alt="Preview"
                    className="w-full h-40 object-cover rounded-lg border border-gray-300"
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">Max file size: 5MB</p>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price (₹) *
              </label>
              <input
                type="number"
                placeholder="Enter price"
                value={newItem.price}
                onChange={(e) => setNewItem(prev => ({ ...prev, price: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                step="0.01"
              />
            </div>

            {/* Category Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={newItem.categoryId || ""}
                onChange={(e) => setNewItem(prev => ({ ...prev, categoryId: Number(e.target.value) }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="" disabled>Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={() => {
                  setShowAddItemModal(false);
                  setNewItem({ name: "", price: "", categoryId: "", imagePath: "" });
                  setError("");
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddItem}
                disabled={!newItem.name || !newItem.price || !newItem.categoryId || loading}
                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg transition-colors"
              >
                {loading ? "Adding..." : "Add Item"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Update Price Modal */}
      {showUpdatePriceModal && (
        <Modal
          title={`Update Price - ${itemToUpdate?.name}`}
          onClose={() => {
            setShowUpdatePriceModal(false);
            setItemToUpdate(null);
            setUpdatedPrice("");
            setError("");
          }}
        >
          <div className="space-y-4">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">Current Price:</p>
              <p className="text-xl font-bold text-gray-900">₹{itemToUpdate?.price}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Price (₹) *
              </label>
              <input
                type="number"
                placeholder="Enter new price"
                value={updatedPrice}
                onChange={(e) => setUpdatedPrice(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                min="0"
                step="0.01"
                autoFocus
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowUpdatePriceModal(false);
                  setItemToUpdate(null);
                  setUpdatedPrice("");
                  setError("");
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdatePrice}
                disabled={!updatedPrice || updatedPrice <= 0 || loading}
                className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg transition-colors"
              >
                {loading ? "Updating..." : "Update Price"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ==================== REUSABLE MODAL COMPONENT ====================
/**
 * Reusable modal component with backdrop and close functionality
 */
function Modal({ title, children, onClose }) {
  // Close modal on escape key press
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}