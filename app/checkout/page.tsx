'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from 'components/cart/cart-context';
import Footer from 'components/layout/footer';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  message: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart } = useCart();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    message: ''
  });

  if (!cart || cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Your cart is empty</h1>
          <p className="mt-4 text-gray-600">
            Add items to your cart before proceeding to checkout.
          </p>
          <button
            onClick={() => router.push('/')}
            className="mt-8 rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        cart: cart.lines.map((item) => ({
          productHandle: item.merchandise.product.handle,
          productTitle: item.merchandise.product.title,
          variantTitle: item.merchandise.title,
          quantity: item.quantity,
          selectedOptions: item.merchandise.selectedOptions
        })),
        customer: formData,
        timestamp: new Date().toISOString()
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) {
        throw new Error('Failed to submit quote request');
      }

      // Redirect to success page
      router.push('/checkout/success');
    } catch (error) {
      console.error('Error submitting quote:', error);
      alert('Failed to submit quote request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold">Quote Request</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
              <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>
              <div className="space-y-4">
                {cart.lines.map((item, idx) => (
                  <div key={idx} className="border-b border-gray-200 pb-4">
                    <p className="font-medium">{item.merchandise.product.title}</p>
                    {item.merchandise.title !== 'Default Title' && (
                      <p className="text-sm text-gray-600">
                        {item.merchandise.title}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">
                      Quantity: {item.quantity}
                    </p>
                  </div>
                ))}
                <div className="pt-4">
                  <p className="text-sm text-gray-600">
                    Total Items: {cart.totalQuantity}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    Pricing will be provided after we receive your quote request.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quote Request Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-2">
            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <h2 className="mb-6 text-lg font-semibold">Your Information</h2>

              {/* Contact Information */}
              <div className="mb-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium">
                    First Name *
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="mb-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="company" className="block text-sm font-medium">
                  Company
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                />
              </div>

              {/* Shipping Address */}
              <h3 className="mb-4 text-base font-semibold">Shipping Address</h3>

              <div className="mb-6">
                <label htmlFor="address" className="block text-sm font-medium">
                  Address *
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                />
              </div>

              <div className="mb-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="city" className="block text-sm font-medium">
                    City *
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label htmlFor="state" className="block text-sm font-medium">
                    State / Province
                  </label>
                  <input
                    type="text"
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="mb-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="zipCode" className="block text-sm font-medium">
                    ZIP / Postal Code
                  </label>
                  <input
                    type="text"
                    id="zipCode"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label htmlFor="country" className="block text-sm font-medium">
                    Country
                  </label>
                  <input
                    type="text"
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>

              {/* Additional Message */}
              <div className="mb-6">
                <label htmlFor="message" className="block text-sm font-medium">
                  Additional Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Any special requests or additional information?"
                  className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:bg-gray-400"
              >
                {loading ? 'Submitting...' : 'Request Quote'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </>
  );
}
