import React from "react";

const Contact = () => {
  return (
    <section className="min-h-screen py-20 px-6 bg-gray-50">
      <div className="max-w-5xl mx-auto">

        <h1 className="text-4xl font-bold mb-6 text-center">
          Contact Us
        </h1>

        <p className="text-center text-gray-600 mb-12">
          Have questions? We'd love to hear from you.
        </p>

        <div className="grid md:grid-cols-2 gap-12">

          {/* Contact Info */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Get In Touch</h2>

            <p className="mb-3 text-gray-600">
              📍 Location: New Delhi, India
            </p>
            <p className="mb-3 text-gray-600">
              📧 Email: support@fitit.com
            </p>
            <p className="mb-3 text-gray-600">
              📞 Phone: +91 98765 43210
            </p>
          </div>

          {/* Contact Form */}
          <form className="space-y-6">
            <input
              type="text"
              placeholder="Your Name"
              className="w-full border border-gray-300 px-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
              required
            />

            <input
              type="email"
              placeholder="Your Email"
              className="w-full border border-gray-300 px-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
              required
            />

            <textarea
              rows="5"
              placeholder="Your Message"
              className="w-full border border-gray-300 px-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
              required
            />

            <button
              type="submit"
              className="bg-black text-white px-6 py-3 rounded-md hover:bg-gray-800 transition"
            >
              Send Message
            </button>
          </form>

        </div>
      </div>
    </section>
  );
};

export default Contact;
