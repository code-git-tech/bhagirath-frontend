// Filename: Gallery.js
import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8080/api/images"; // Spring Boot backend

function Gallery() {
  const [images, setImages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Fetch images from backend
  const fetchImages = async () => {
    try {
      const res = await axios.get(API_BASE);
      setImages(res.data);
      return res.data; // Return the fetched images
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  }, [images.length]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  // Upload Image - FIXED VERSION
  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.post(`${API_BASE}/uploadGallery`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      // Wait for images to be fetched, then set the index
      const updatedImages = await fetchImages();
      setCurrentIndex(updatedImages.length - 1); // Show newly uploaded image (last one)
      
    } catch (err) {
      console.error(err);
      alert("❌ Failed to upload image.");
    }
  };

  const handleRemoveImage = async (id) => {
    try {
      await axios.delete(`${API_BASE}/${id}`);
      await fetchImages(); // Wait for fetch to complete
      setCurrentIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } catch (err) {
      console.error(err);
      alert("❌ Failed to remove image.");
    }
  };

  // Auto-slide
  useEffect(() => {
    if (images.length > 0) {
      const timer = setInterval(nextSlide, 4000);
      return () => clearInterval(timer);
    }
  }, [nextSlide, images.length]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 p-6 flex flex-col items-center">
      {/* Header */}
      <h1 className="text-4xl font-extrabold text-gray-800 mb-8">
        📸 Gallery
      </h1>

      {images.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-8xl mb-4">📸</div>
          <h3 className="text-2xl font-bold text-gray-600 mb-2">No Images Yet</h3>
          <p className="text-gray-500">Upload your first image to get started</p>
        </div>
      ) : (
        <>
          {/* Slider Container */}
          <div className="relative w-full max-w-5xl flex items-center justify-center">
            {/* Left Arrow */}
            <button
              onClick={prevSlide}
              className="absolute left-0 bg-white shadow-md rounded-full p-3 text-2xl hover:bg-gray-100 transition z-10"
            >
              ◀
            </button>

            {/* Slides */}
            <div className="overflow-hidden w-full rounded-2xl shadow-2xl aspect-[16/9]">
              <div
                className="flex transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {images.map((img, idx) => (
                  <div key={img.id} className="w-full flex-shrink-0 relative">
                    <img
                      src={`http://localhost:8080${img.url}`}
                      alt={`slide-${idx}`}
                      className="w-full h-[650px] object-cover rounded-2xl"
                    />
                    {/* Remove button */}
                    <button
                      onClick={() => handleRemoveImage(img.id)}
                      className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full shadow hover:bg-red-600 transition"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Arrow */}
            <button
              onClick={nextSlide}
              className="absolute right-0 bg-white shadow-md rounded-full p-3 text-2xl hover:bg-gray-100 transition z-10"
            >
              ▶
            </button>
          </div>

          {/* Dots */}
          <div className="flex mt-6 space-x-3">
            {images.map((_, idx) => (
              <div
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-4 h-4 rounded-full cursor-pointer transition ${
                  idx === currentIndex ? "bg-pink-500" : "bg-gray-300"
                }`}
              ></div>
            ))}
          </div>
        </>
      )}
      

      {/* Upload Button */}
<label className="fixed bottom-20 right-6 bg-pink-500 text-white p-4 rounded-full shadow-lg cursor-pointer hover:bg-pink-600 text-3xl transition">
        +
        <input
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleImageUpload}
        />
      </label>

      {/* ===== Fixed Bottom Footer ===== */}
<footer className="fixed bottom-0 left-0 w-full bg-blue-700 text-white py-4 text-center shadow-md">
  <p className="text-lg font-semibold tracking-wide">
    🎉 Thanks for visiting Bhagirsth Seva Sadan 🎉
  </p>
</footer>

    </div>
  );
}

export default Gallery;